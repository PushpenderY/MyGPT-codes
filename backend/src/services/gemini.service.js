const generateGeminiResponse = async (message) =>{
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers:{
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts:[
                                {
                                    text: message
                                }
                            ]
                        }
                    ]
                })
            }

        );
        const data = await response.json();

        const aiReply= data?.candidates?.[0]?.content?.parts?.[0]?.text;

        return aiReply || "No response from Gemini";
    }
    catch (error){
        console.error("Gemini Service Error:", error);
        throw new Error("Failed to generate AI response");
    }
};

export { generateGeminiResponse };