import { generateGeminiResponse } from "../services/gemini.service.js";

const chatWithAI = async (req, res) =>{
    try{
        const {message} = req.body;

        if(!message?.trim()){
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }
        const aiReply = await generateGeminiResponse(message);
        return res.status(200).json({
            success: true,
            reply: aiReply
        });
    }catch(error){
        console.log("Chat Controller Error: ", error);

        return res.status(500).json({
            success: false,
            message:"Internal Server Error"
        })
    }
};

export { chatWithAI }; 