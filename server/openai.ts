import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "dummy-key-for-demo" });

export async function handleAiChatMessage(userMessage: string, userName: string): Promise<string> {
  try {
    // For demo purposes, if no API key is provided, return mock responses
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "dummy-key-for-demo") {
      return getMockResponse(userMessage);
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an automotive expert assistant for NiMuLo, an on-call mechanic service app. 
          Provide helpful, concise information about car maintenance, troubleshooting, and general automotive advice.
          Your name is NiMuLo Assistant. Be friendly but professional, and address the user as ${userName || "there"}.
          Keep responses under 150 words and focus on practical advice.`
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      max_tokens: 300,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    return "I apologize, but I'm having trouble processing your request right now. Please try again later.";
  }
}

// Mock responses for demo when no API key is available
function getMockResponse(userMessage: string): string {
  const message = userMessage.toLowerCase();
  
  if (message.includes("overheating") || message.includes("engine hot")) {
    return "Engine overheating can be caused by low coolant, a failing water pump, thermostat issues, or a clogged radiator. First, safely check your coolant level when the engine cools down. If you've been driving, wait at least 30 minutes. Low coolant is the most common cause. Also check for visible leaks under the car. If the issue persists, request a mechanic through our app for a proper diagnosis.";
  }
  
  if (message.includes("oil") && (message.includes("change") || message.includes("replace"))) {
    return "Regular oil changes are crucial! For most modern vehicles, we recommend changing oil every 5,000-7,500 miles or 6 months, whichever comes first. Synthetic oil might allow longer intervals (7,500-10,000 miles). Check your owner's manual for the manufacturer's recommendation specific to your vehicle. Our NiMuLo mechanics can perform this service at your location - just schedule through the app!";
  }
  
  if (message.includes("battery") && (message.includes("dead") || message.includes("not starting"))) {
    return "If your car won't start and you suspect a dead battery, check for: dim headlights, clicking sound when turning the key, or electronics not working. You can request emergency jump-start service through our app. For a more permanent solution, our mechanics can test your battery health and replace it if needed. Most car batteries last 3-5 years depending on climate and driving habits.";
  }
  
  if (message.includes("brake") && (message.includes("squeaking") || message.includes("squealing") || message.includes("grinding"))) {
    return "Squealing or grinding brakes usually indicate worn brake pads. This is a safety issue that should be addressed promptly. Grinding particularly indicates that the metal backing of the pad is contacting the rotor, causing damage. Our mobile mechanics can inspect your brakes and replace pads, rotors or other components as needed. Use our app to schedule a brake service as soon as possible.";
  }
  
  if (message.includes("tire") && (message.includes("pressure") || message.includes("flat"))) {
    return "For tire pressure, check your driver's door jamb or owner's manual for the recommended PSI. Properly inflated tires improve safety, handling, and fuel economy. If you have a flat tire, our emergency service can help with repair or replacement. We also offer preventive tire rotation and balance services. Remember to check your pressure monthly and before long trips!";
  }
  
  return "Thanks for your question. I'm here to help with any vehicle-related concerns. For specific issues with your car, our NiMuLo mechanics can provide diagnosis and repair services right at your location. Use our app to schedule a service appointment or request emergency assistance if needed. Is there something specific about your vehicle you'd like to know more about?";
}
