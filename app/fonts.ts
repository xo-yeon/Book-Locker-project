import { IM_Fell_English, Nanum_Myeongjo, Song_Myung } from "next/font/google";

// 빌드할 때 내려받아 앱에서 직접 내보낸다. 한글 글꼴은 글자 묶음별로 필요할 때만 받는다.
const song = Song_Myung({ weight: "400", preload: false, variable: "--font-song" });
const myeongjo = Nanum_Myeongjo({ weight: ["400", "700", "800"], preload: false, variable: "--font-myeongjo" });
const fell = IM_Fell_English({ weight: "400", subsets: ["latin"], variable: "--font-fell" });

export const fontVariables = `${song.variable} ${myeongjo.variable} ${fell.variable}`;
