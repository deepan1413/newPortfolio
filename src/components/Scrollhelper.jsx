import { useEffect, useState } from "react";
import { Html } from "@react-three/drei";

export default function ScrollHelper() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 4000);
    const dismiss = () => { clearTimeout(timer); setVisible(false); };
    window.addEventListener("wheel", dismiss, { passive: true });
    window.addEventListener("touchmove", dismiss, { passive: true });
    window.addEventListener("keydown", dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);
  if (!visible) return null;
  return (
    <Html center style={{ pointerEvents: "none" }}>
      <img style={{ width: "30vh" }} src={window.matchMedia("(pointer: coarse)").matches ? "/Textures/mobileScroll.png" : "/Textures/pcScroll.png"} alt="Scroll to explore" />
    </Html>
  );
}
