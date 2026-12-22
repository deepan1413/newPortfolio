import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useThree, useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader, VideoTexture, ClampToEdgeWrapping, Vector3, MathUtils, SRGBColorSpace } from "three";
import { useScroll, Text } from "@react-three/drei";
import gsap from "gsap";
import ScenePanels from "./components/ScenePanels";

export default function MyCameraScroll({ nodes }) {
  const [TVScreen, setTVScreen] = useState(null);
  const [stage, setStage] = useState("");
  const stageRef = useRef("");
  const marks = useRef({});
  const lastOffset = useRef(-1);
  const videoRef = useRef(null);
  useEffect(() => {
    const video = document.createElement("video");
    video.src = "/tv.mp4";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    const texture = new VideoTexture(video);
    texture.colorSpace = SRGBColorSpace;
    texture.center.set(0.65, 0.32);
    texture.rotation = Math.PI / 2;
    texture.repeat.set(2, 1);
    texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
    videoRef.current = video;
    setTVScreen(texture);
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      texture.dispose();
      videoRef.current = null;
    };
  }, []);
  const walltexture = useLoader(TextureLoader, "/Textures/wall.jpg");

  const { camera, size } = useThree();
  const frameCorner = useRef(new Vector3());
  useEffect(() => {
    camera.fov = size.width <= 1000 ? 100 : 45;
    camera.updateProjectionMatrix();
  }, [camera, size.width]);
  const tlRef = useRef();
  const frontDoorRef = useRef();
  const shelfLeftDoorRef = useRef();
  const shelfRigtDoorRef = useRef();
  const bedroomDoorRef = useRef();
  const windmillLeaf = useRef();
  const introTextRef = useRef();
  const welcomeTextRef = useRef();
  const showTextRef = useRef();

  const collegeTextRef = useRef();
  const diplomaTextRef = useRef();
  const rightskillTextRef = useRef();
  const leftskillTextRef = useRef();
  const languagesTextRef = useRef();
  const projectsTextRef = useRef();
  const messageTextRef = useRef();

  const scroll = useScroll();

  // start position: [ -23.234795944690745, 3.2570048661493995, 26.918081948657154],

  useFrame((_, delta) => {
    const timeline = tlRef.current;
    if (!timeline) return;
    if (Math.abs(lastOffset.current - scroll.offset) > 0.00001) {
      lastOffset.current = scroll.offset;
      timeline.progress(scroll.offset);
      const time = timeline.time();
      const nextStage = time >= marks.current.contact - 0.8 ? "contact"
        : time >= marks.current.projects - 0.8 && time < marks.current.projectsEnd ? "projects" : "";
      if (nextStage !== stageRef.current) {
        stageRef.current = nextStage;
        setStage(nextStage);
      }
      const video = videoRef.current;
      const showVideo = time >= marks.current.tvStart && time <= marks.current.tvEnd;
      if (video && showVideo && video.paused) video.play().catch(() => {});
      if (video && !showVideo && !video.paused) video.pause();
    }
    // Preserve the animated tour; on narrow screens smoothly fit the actual
    // frame at the two reading stops so its contents remain legible.
    let fov = size.width <= 1000 ? 100 : 45;
    const time = timeline.time();
    const frame = time >= marks.current.contact ? nodes.PhotoFrameScene3
      : time >= marks.current.projects && time <= marks.current.projectsEnd - 1.8 ? nodes.PhotoFrameScene2 : null;
    if (frame && size.width <= 1000) {
      camera.updateMatrixWorld();
      const corner = frameCorner.current;
      const { min, max } = frame.geometry.boundingBox;
      let extent = 0;
      for (const x of [min.x, max.x]) {
        for (const z of [min.z, max.z]) {
          corner.set(x, max.y, z).applyMatrix4(frame.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
          if (corner.z < -camera.near) {
            extent = Math.max(extent, Math.abs(corner.x / corner.z) / (camera.aspect * 0.82), Math.abs(corner.y / corner.z) / 0.72);
          }
        }
      }
      if (extent > 0) fov = MathUtils.clamp(MathUtils.radToDeg(2 * Math.atan(extent)), 40, 100);
    }
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = MathUtils.damp(camera.fov, fov, 9, delta);
      camera.updateProjectionMatrix();
    }
    if (windmillLeaf.current) windmillLeaf.current.rotation.z -= delta * 1.2;
  });

  useLayoutEffect(() => {
    const context = gsap.context(() => {
    tlRef.current = gsap.timeline({ paused: true });
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -20.55,
      y: 2.88,
      z: 23.78,
    });
    tlRef.current.to(welcomeTextRef.current.material, {
      duration: 1,
      opacity: 1,
    });
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -12.713621,
      y: 2.18403,
      z: 13.097359,
    });
    tlRef.current.to(introTextRef.current.material, {
      duration: 1,
      opacity: 1,
    });

    tlRef.current.to(camera.position, {
      duration: 2,
      x: -2.939923478216972,
      y: 1.1872855480563205,
      z: 4.116440804404311,
    });

    tlRef.current.to(
      camera.rotation,
      {
        duration: 2,
        x: -0.012440764314818395,
        y: -0.2958413038911087,
        z: -0.003627210232000859,
      },
      "<"
    );

    //door open
    tlRef.current.to(frontDoorRef.current.rotation, {
      duration: 2,
      y: -Math.PI / 2,
    });
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -2.3432409371826726,
      y: 1,
      z: -2,
    });
    tlRef.current.to(
      camera.rotation,
      {
        duration: 2,
        x: 0,
        y: -1.6,
        z: 0,
      },
      "<"
    );

    marks.current.tvStart = tlRef.current.duration() - 2;
    tlRef.current.to(showTextRef.current.material, {
      duration: 2,
      opacity: 1,
    });

    tlRef.current.to(camera.position, {
      duration: 2,
      x: -2.8,
      y: 1.8,
      z: -2.6,
    });
    tlRef.current.to(
      camera.rotation,
      {
        duration: 2,
        x: 0,
        y: 0,
        z: 0,
      },
      "<"
    );
    marks.current.tvEnd = tlRef.current.duration();
    tlRef.current.to(
      [collegeTextRef.current.material, diplomaTextRef.current.material],
      { duration: 2, opacity: 1 },
      
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -4.7,
      z: -0.1,
    });

    tlRef.current.to(camera.position, {
      duration: 2,
      x: -5.201455857336265,
      y: 3.2517468963757246,
      z: -5.957551709864222,
    });
    tlRef.current.to(
      camera.rotation,

      {
        duration: 2,
        x: 0,
        y: -1.6,
        z: 0,
      }
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -3,
      y: 5,
      z: -6.5,
    });
    tlRef.current.to(
      camera.rotation,

      {
        duration: 2,
        x: 0,
        y: 0,
        z: 0,
      },
      "<"
    );
    tlRef.current.to(
      languagesTextRef.current.material,
      {
        opacity: 1,
      },
      "<"
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -2.78,
      y: 4.23,
      z: -5.2,
    });
    tlRef.current.to(languagesTextRef.current.material, {
      opacity: 0,
    });
    tlRef.current.to(shelfLeftDoorRef.current.rotation, {
      duration: 2,
      y: -0.868,
    });

    tlRef.current.to(
      shelfRigtDoorRef.current.rotation,
      {
        duration: 2,
        y: 0.824,
      },
      "<"
    );
    tlRef.current.to(
      rightskillTextRef.current.material,
      {
        opacity: 1,
      },
      "<"
    );
    tlRef.current.to(
      leftskillTextRef.current.material,
      {
        opacity: 1,
      },
      "<"
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -1.6,
      y: 4,
      z: -5.6,
    });
    tlRef.current.to(
      camera.rotation,

      {
        duration: 2,
        x: 0,
        y: -3,
        z: 0,
      },
      "<"
    );
    marks.current.projects = tlRef.current.duration();
    tlRef.current.to(projectsTextRef.current.material, {
      duration: 2,
      opacity: 1,
    });
    marks.current.projectsEnd = tlRef.current.duration() + 1.8;
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -3.6,
      y: 3.5,
      z: -6.6,
    });
    tlRef.current.to(
      bedroomDoorRef.current.rotation,
      {
        duration: 2,
        z: 1.5,
      },
      "<"
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -3,
      y: 3.75,
      z: -1.1,
    });
    tlRef.current.to(
      camera.rotation,

      {
        duration: 2,
        x: 0,
        y: -4.9,
        z: 0,
      },
      "<"
    );
    tlRef.current.to(camera.position, {
      duration: 2,
      x: -2.5,
      y: 4.5,
      z: -1.5,
    });
    tlRef.current.to(
      camera.rotation,

      {
        duration: 2,
        x: 0,
        y: -3,
        z: 0,
      },
      "<"
    );
    marks.current.contact = tlRef.current.duration();
    tlRef.current.to(messageTextRef.current.material, {
      duration: 2,
      opacity: 1,
    });
    });
    lastOffset.current = -1;
    return () => { context.revert(); tlRef.current = null; };
  }, [camera]);

  return (
    <>
      <group
        ref={frontDoorRef}
        position={[-3.051, 1.155, -0.123]}
        scale={[2.27, 2.27, 3.446]}
      >
        <mesh geometry={nodes.frontDoor.geometry}>
          <meshStandardMaterial color="#2a9f7c" />
        </mesh>
      </group>
      <mesh
        ref={windmillLeaf}
        geometry={nodes.windmillLeaf.geometry}
        material={nodes.windmillLeaf.material}
        position={[-5.451, 11.01, -19.27]}
      >
        <meshStandardMaterial color="#8b3e2f" metalness={0.2} roughness={0.9} />
      </mesh>
      <mesh
        ref={shelfLeftDoorRef}
        geometry={nodes.shelfDoorLeft.geometry}
        material={nodes.shelfDoorLeft.material}
        position={[-3.148, 4.112, -6.612]}
        rotation={[Math.PI, -3.1, Math.PI]}
      >
        <meshPhysicalMaterial map={walltexture} />
      </mesh>
      <mesh
        ref={shelfRigtDoorRef}
        geometry={nodes.shelfDoorRight.geometry}
        material={nodes.shelfDoorRight.material}
        position={[-2.393, 4.103, -6.612]}
        rotation={[-Math.PI, 3.1, -Math.PI]}
      >
        <meshPhysicalMaterial map={walltexture} />
      </mesh>
      <mesh
        geometry={nodes.TVScreen.geometry}
        material={nodes.TVScreen.material}
        position={[-0.392, 0.75, -2.192]}
        rotation={[0, 0.002, -Math.PI / 2]}
        scale={0.534}
      >
        {/* Changing a material from no texture to a video texture requires a
            fresh shader. The screen is emissive, so use an unlit material. */}
        {TVScreen ? (
          <meshBasicMaterial key="tv-playing" map={TVScreen} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="tv-standby" color="#211b18" toneMapped={false} />
        )}
      </mesh>
      <ScenePanels stage={stage} nodes={nodes} walltexture={walltexture} />
      <mesh
        ref={bedroomDoorRef}
        geometry={nodes.bedroomDoor.geometry}
        material={nodes.bedroomDoor.material}
        position={[-2.835, 3.598, -4.444]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial color="#2a9f7c" />
      </mesh>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-17.969403340083357, 3, 21.293568958663037]}
        //l-r  , t-down , f-b
        ref={welcomeTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.2}
        rotation={[0, -7, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"Hi, welcome\nThis is my courage themed portfolio"}
      </Text>
      <Text
        position={[-2.12, 4.85, -0.17]}
        //l-r  , t-down , f-b
        ref={messageTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.08}
        rotation={[0, 3, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#fff6de"
        material-opacity={0}
      >
        {"Send message"}
      </Text>
      <Text
        position={[-1.358, 4.25, -4.582]}
        //l-r  , t-down , f-b
        ref={projectsTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.08}
        rotation={[0, 3, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"These are my projects"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-9.969403340083357, 2.2, 10.293568958663037]}
        //l-r  , t-down , f-b
        ref={introTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.3}
        rotation={[0, -7, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"i'm deepan\njunior software developer, b.tech(CSE)"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-1.2454121182227138, 1.3, -2.1]}
        //l-r  , t-down , f-b
        ref={showTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.2}
        rotation={[0, 30, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"i like cartoons"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-3.5, 1.806, -4.1]}
        //l-r  , t-down , f-b
        ref={collegeTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.1}
        rotation={[0, 0, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"b.tech cse\nvtu\n7.4cgp\n2022 – 2026"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-2.3, 1.806, -4.1]}
        //l-r  , t-down , f-b
        ref={diplomaTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.1}
        rotation={[0, 0, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"diploma cse\nkmptc\n7.6cgp\n2019 – 2022"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-3, 5.12, -6.9]}
        //l-r  , t-down , f-b
        ref={languagesTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.05}
        rotation={[0, 0, 0]}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"Languages"}
      </Text>
      <Text
        // -23.234795944690745, 3.2570048661493995, 26.918081948657154
        position={[-2.32, 4.2, -6.4]}
        //l-r  , t-down , f-b
        ref={rightskillTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.05}
        rotation={[0, 11.55, 0]}
        textAlign="right"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {
          "i'm having experince on\nflutter\nreact\nthree.js\njava\njavascript\npython,c"
        }
      </Text>
      <Text
        position={[-3.23, 4.2, -6.5]}
        //l-r  , t-down , f-b
        ref={leftskillTextRef}
        font="/fonts/Bangers.ttf"
        fontSize={0.05}
        rotation={[0, -11.55, 0]}
        textAlign="left"
        anchorX="center"
        anchorY="middle"
        color="#2d1d04"
        material-opacity={0}
      >
        {"also\nnode.js\nsql\nblender\nadobe ae,pr\nfigma\nIOT\nnetworking(CCNA)"}
      </Text>
    </>
  );
}
