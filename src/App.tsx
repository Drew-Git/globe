// src/App.tsx
import { useState } from "react";
import GlobeScene from "./components/GlobeScene";
import WorkList from "./components/WorkList";
import WorkDetail from "./components/WorkDetail";
import { workLocations } from "./data/workLocations";

function App() {
    const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

    const selected = workLocations.find((w) => w.id === selectedId);

    return (
        <div className="relative w-screen h-100vh" style={{ width:'100vw', height: "100vh", background: 'white' }}>
            <GlobeScene
                locations={workLocations}
                selectedId={selectedId}
                onSelect={setSelectedId}
            />
            <WorkList
                data={workLocations}
                selectedId={selectedId}
                onSelect={setSelectedId}
            />
            <WorkDetail selected={selected} />
        </div>
    );
}

export default App;