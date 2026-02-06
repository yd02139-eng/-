
import { GoogleGenAI, Type } from "@google/genai";
import { Position, AIAdvice } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIHint = async (maze: number[][], start: Position, end: Position): Promise<AIAdvice> => {
  const mazeString = maze.map(row => row.join('')).join('\n');
  
  const prompt = `
    당신은 미로 러너 프로그램을 위한 전문 네비게이터입니다.
    다음과 같은 2D 그리드 미로 정보를 제공합니다:
    0 = 통로 (Path)
    1 = 벽 (Wall)
    
    미로 데이터:
    ${mazeString}
    
    현재 위치 (x, y): (${start.x}, ${start.y})
    출구 위치 (x, y): (${end.x}, ${end.y})
    
    시작 지점에서 끝 지점까지의 최단 경로를 찾고, 플레이어에게 짧은 한국어 전술 팁을 제공하세요.
    경로(path)는 x와 y 좌표를 가진 객체들의 배열로 반환하십시오.
    reasoning 필드에는 플레이어의 사기를 북돋우거나 전략적인 조언을 한국어로 작성하세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 4000 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            path: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                },
                required: ["x", "y"],
              },
            },
            reasoning: {
              type: Type.STRING,
              description: "한국어로 된 짧은 전략적 조언.",
            },
          },
          required: ["path", "reasoning"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result as AIAdvice;
  } catch (error) {
    console.error("AI Hint Error:", error);
    return { path: [], reasoning: "집중하세요. 출구가 오른쪽 하단 근처에 있습니다." };
  }
};
