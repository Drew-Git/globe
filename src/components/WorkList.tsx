// src/components/WorkList.tsx
import type { WorkPoint } from "../data/workLocations";

interface Props {
    data: WorkPoint[];
    selectedId?: string;
    onSelect: (id: string) => void;
}

export default function WorkList({ data, selectedId, onSelect }: Props) {
    return (
        <div className="absolute left-4 top-4 z-10 bg-white/80 backdrop-blur-sm rounded-xl p-4 w-64 shadow-lg">
            <h2 className="text-lg font-semibold mb-2">근무지 목록</h2>
            <ul className="space-y-1">
                {data.map((item) => (
                    <li
                        key={item.id}
                        className={`p-2 rounded cursor-pointer ${
                            item.id === selectedId ? "bg-blue-500 text-white" : "hover:bg-blue-100"
                        }`}
                        onClick={() => onSelect(item.id)}
                    >
                        {item.name}
                    </li>
                ))}
            </ul>
        </div>
    );
}