// src/data/workLocations.ts
export interface WorkPoint {
    id: string;
    name: string;
    lat: number;
    lng: number;
    description: string;
}

export const workLocations: WorkPoint[] = [
    { id: "1", name: "서울 본사", lat: 37.5665, lng: 126.9780, description: "프론트엔드 개발자 (2021~2022)" },
    { id: "2", name: "부산 지사", lat: 35.1796, lng: 129.0756, description: "Vue 프로젝트 리드 (2022)" },
    // ...총 20개
];