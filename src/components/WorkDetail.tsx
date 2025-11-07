// src/components/WorkDetail.tsx
import type { WorkPoint } from "../data/workLocations";

interface Props {
    selected?: WorkPoint;
}

export default function WorkDetail({ selected }: Props) {
    if (!selected) return null;
    return (
        <div className="absolute right-4 top-4 z-10 bg-white/80 backdrop-blur-sm rounded-xl p-4 w-72 shadow-lg">
            <h3 className="text-xl font-bold mb-2">{selected.name}</h3>
            <p className="text-sm text-gray-700">{selected.description}</p>
        </div>
    );
}