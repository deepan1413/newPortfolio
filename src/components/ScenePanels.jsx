import { useMemo, useRef, useState } from "react";
import { Html, useScroll } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import projectData from "../projects.json";

const projects = [...new Map(projectData.map(project => [project.url, project])).values()];
const recipient = "deepan14132002@gmail.com";
const web3formsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
const messageSource = "This message came from the Three.js portfolio.";

async function sendContact(data) {
  const signal = AbortSignal.timeout(15000);
  if (web3formsKey) {
    // Web3Forms expects browser-side submissions. Its access key is a public
    // form identifier, not a secret provider API key.
    const body = new FormData();
    body.set("access_key", web3formsKey);
    body.set("name", data.name);
    body.set("email", data.email);
    body.set("message", `${data.message}\n\n${messageSource}`);
    body.set("subject", "New message from Three.js portfolio");
    body.set("from_name", "Deepan's Three.js Portfolio");
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body,
      signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success !== true) {
      throw new Error("Email service could not accept your message. Please try again or email me directly.");
    }
    return;
  }

  // Keep the previous server-only Resend integration as an optional fallback
  // for deployments that do not configure Web3Forms.
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.sent !== true) {
    throw new Error(result.error || "Message could not be sent. Please try again or email me directly.");
  }
}

function ContactForm() {
  const [status, setStatus] = useState({ kind: "", text: "" });
  const pending = useRef(false);
  const submit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const data = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    if (data.website || !data.name || !data.email || !data.message) {
      setStatus({ kind: "error", text: "Please fill in all fields." });
      return;
    }
    pending.current = true;
    setStatus({ kind: "loading", text: "Sending your message…" });
    try {
      await sendContact(data);
      form.reset();
      setStatus({ kind: "success", text: "Your message was accepted for delivery. Thank you!" });
    } catch (error) {
      setStatus({ kind: "error", text: error.name === "TimeoutError" ? "Sending timed out. Please try again later or email me directly."
        : error instanceof TypeError ? "Network error. Please try again or email me directly." : error.message });
    } finally {
      pending.current = false;
    }
  };
  return (
    <form className="scene-contact" onSubmit={submit}>
      <label>Your name<input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>Message<textarea name="message" rows={3} maxLength={3000} required /></label>
      <div className="scene-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" disabled={status.kind === "loading"}>{status.kind === "loading" ? "Sending…" : "Send message"}</button>
      <p role="status" aria-live="polite" className={status.kind}>{status.text}</p>
      <a href={`mailto:${recipient}`}>Email me directly instead</a>
    </form>
  );
}

// The GLTF's inner picture mesh is an X/Z plane facing local +Y.
// Match the HTML's world size and orientation to its measured geometry,
// compensating for non-uniform mesh scale rather than using screen coordinates.
function FrameSurface({ node, active, label, texture, children }) {
  const scroll = useScroll();
  const compact = useThree(state => state.size.width <= 600);
  const portal = useRef(scroll.fixed);
  const surface = useMemo(() => {
    node.geometry.computeBoundingBox();
    const { min, max } = node.geometry.boundingBox;
    const width = (max.x - min.x) * node.scale.x;
    const height = (max.z - min.z) * node.scale.z;
    const cssWidth = 560;
    return {
      position: [(min.x + max.x) / 2, max.y + 0.0008 / node.scale.y, (min.z + max.z) / 2],
      scale: [1 / node.scale.x, 1 / node.scale.z, 1 / node.scale.y],
      // Drei transform maps 400 CSS px to one world unit at distanceFactor=1.
      distanceFactor: 400 * width * 0.99 / cssWidth,
      style: { width: cssWidth, height: cssWidth * height / width },
    };
  }, [node]);

  return (
    <mesh geometry={node.geometry} material={node.material} position={node.position}
      quaternion={node.quaternion} scale={node.scale}>
      {texture && <meshBasicMaterial map={texture} />}
      <Html transform portal={portal} position={surface.position}
        rotation={[-Math.PI / 2, 0, 0]} scale={surface.scale}
        distanceFactor={surface.distanceFactor} occlude={active}
        zIndexRange={[10, 0]} pointerEvents={active ? "auto" : "none"}>
        <section hidden={!active} className="scene-panel" data-compact={compact} aria-label={label} style={surface.style}>
          {children}
        </section>
      </Html>
    </mesh>
  );
}

export default function ScenePanels({ stage, nodes, walltexture }) {
  return (
    <>
      <FrameSurface node={nodes.PhotoFrameScene2} active={stage === "projects"} label="Projects">
        <ul className="scene-projects">
          {projects.map(project => (
            <li key={project.url}>
              <a href={project.url} target="_blank" rel="noopener noreferrer">{project.name.replaceAll("-", " ")}</a>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>
      </FrameSurface>
      <FrameSurface node={nodes.PhotoFrameScene3} active={stage === "contact"} label="Send message" texture={walltexture}>
        <ContactForm />
      </FrameSurface>
    </>
  );
}
