import { ScrollControls, useGLTF, Sky, Environment, Cloud, Clouds } from "@react-three/drei";
import Model from "../public/Model/Model";


import MyCameraScroll from "./MyCameraControll";
import ScrollHelper from "./components/Scrollhelper";
export default function App() {
  const { nodes } = useGLTF("/Model/model.glb");

  return (
    <>
      <Sky />
      <Environment files="/environment/city.hdr" />

      <directionalLight position={[10, 2, 3]} intensity={5} />
      <directionalLight position={[-10, -2, -3]} intensity={5} />
      <Clouds texture="/environment/cloud.png">
        <Cloud
          position={[5, 13, -10]}
          bounds={[10, 2, 2]}
          scale={1}
          opacity={0.5}
        />
        <Cloud
          position={[4, 13, 10]}
          bounds={[10, 2, 2]}
          scale={1}
          opacity={0.5}
        />
        <Cloud
          position={[-6, 13, -10]}
          bounds={[10, 2, 2]}
          scale={1}
          opacity={0.5}
        />
      </Clouds>
     
      <Model />
      <ScrollControls pages={14}>
        <MyCameraScroll nodes={nodes} />
      </ScrollControls>
      <ScrollHelper />
    </>
  );
}
