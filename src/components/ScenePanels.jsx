import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { Html } from "@react-three/drei";
import projectData from "../projects.json";

const projects = [...new Map(projectData.map(project => [project.url, project])).values()];
const recipient = "deepan14132002@gmail.com";

function ContactForm() {
  const [status, setStatus] = useState({ kind: "", text: "" });
  const pending = useRef(false);
  const submit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const data = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    if (!data.name || !data.email || !data.message) {
      setStatus({ kind: "error", text: "Please fill in all fields." });
      return;
    }
    pending.current = true;
    setStatus({ kind: "loading", text: "Sending your message…" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.sent !== true) throw new Error(result.error || "Message could not be sent. Please try again or email me directly.");
      form.reset();
      setStatus({ kind: "success", text: "Your message was accepted for delivery. Thank you!" });
    } catch (error) {
      setStatus({ kind: "error", text: error.name === "TimeoutError" ? "Sending timed out. Please try again later or email me directly." : error.message });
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

export default function ScenePanels({ stage, jumpTo }) {
  const anchor = useRef(null);
  const direction = useRef(new Vector3());
  const portal = useRef(document.getElementById("root"));
  const { size } = useThree();
  useFrame(({ camera }) => {
    if (anchor.current) {
      camera.getWorldDirection(direction.current);
      anchor.current.position.copy(camera.position).add(direction.current);
      anchor.current.updateMatrixWorld();
    }
  });
  return (
    <group ref={anchor}>
    <Html fullscreen portal={portal} calculatePosition={() => [size.width / 2, size.height / 2]} zIndexRange={[100, 0]} style={{ pointerEvents: "none" }}>
      <nav className="scene-nav" aria-label="Portfolio sections">
        <button onClick={() => jumpTo("projects")}>Projects</button>
        <button onClick={() => jumpTo("contact")}>Contact</button>
      </nav>
      {stage === "projects" && (
        <section className="scene-panel scene-panel--projects" aria-label="Projects" onWheel={e => e.stopPropagation()}>
          <h2>These are my projects</h2>
          <ul className="scene-projects">
            {projects.map(project => (
              <li key={project.url}>
                <a href={project.url} target="_blank" rel="noopener noreferrer">{project.name.replaceAll("-", " ")}</a>
                <p>{project.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {
        <section hidden={stage !== "contact"} className="scene-panel scene-panel--contact" aria-label="Send message" onWheel={e => e.stopPropagation()}>
          <h2>Send message</h2>
          <ContactForm />
        </section>
      }
    </Html>
    </group>
  );
}
