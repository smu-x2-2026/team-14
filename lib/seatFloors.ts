// 좌석의 진짜 이름을 찾는다. 대부분은 저장한 이름 그대로다.
import data from "@/data/seat-floors.json";
import { seatLabel, type Floors } from "./seatmap";

const FLOORS: Floors = data;

// 화면에 보여 줄 좌석 이름. 예: "A1", "지하 2층 A1"
export const seatName = (hall: string, seat: string) => seatLabel(FLOORS, hall, seat);
// 좌석도 양쪽 끝에 적는 줄 이름
export const rowName = (hall: string, row: string) => FLOORS[hall]?.[row]?.row ?? row;
// 다른 층에 있는 자리면 그 층 이름, 아니면 빈 글자
export const floorName = (hall: string, seat: string) => FLOORS[hall]?.[seat[0]]?.floor ?? "";
