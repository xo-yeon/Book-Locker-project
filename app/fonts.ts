import { Cormorant_Garamond, Noto_Serif_KR } from "next/font/google";

// 빌드할 때 내려받아 앱에서 직접 내보낸다. 한글 글꼴은 글자 묶음별로 필요할 때만 받는다.
const serif = Noto_Serif_KR({ weight: ["200", "300", "400", "600"], preload: false, variable: "--font-serif" });
const latin = Cormorant_Garamond({ weight: ["300", "500"], subsets: ["latin"], variable: "--font-garamond" });

export const fontVariables = `${serif.variable} ${latin.variable}`;
