import json
from app.llm.lmstudio_llm import LMStudioLLM
from pydantic import BaseModel, ValidationError

class AiCopyResponse(BaseModel):
    headline: str
    description: str
    push_message: str
    cta: str

class AiCopyService:
    def __init__(self):
        self.llm = LMStudioLLM()

    async def generate_campaign_copy(self, merchant_name: str, discount_details: str, target_audience: str, campaign_goal: str, tone: str = "Professional", creative_angle: str = "Standard") -> dict:
        prompt = f"""
        You are an elite, multi-award-winning marketing copywriter for a bank's local merchant offers program. 
        Your goal is to generate truly innovative, out-of-the-box, and deeply engaging campaign copy that shatters conventional, boring banking promotions.
        
        Merchant Name: {merchant_name}
        Discount Details: {discount_details}
        Target Audience: {target_audience}
        Campaign Goal: {campaign_goal}
        Tone of Voice: {tone}
        Creative Angle: {creative_angle}

        Focus on psychological hooks, captivating storytelling, and an irresistible call to action.
        Be vivid, exciting, and highly persuasive. If the tone is 'Humorous', be genuinely funny. If it's 'Urgent', make it unmissable.

        Constraints:
        - Output MUST ONLY BE a valid JSON object.
        - The JSON must match this EXACT schema: {{"headline": "string", "description": "string", "push_message": "string", "cta": "string"}}
        - Do NOT include any compliance-violating language.
        - Do NOT make any guaranteed financial claims.
        """

        raw_response = await self.llm.generate(prompt)

        # Attempt to parse and validate JSON
        try:
            # Strip markdown code blocks if the LLM wrapped the JSON
            if raw_response.startswith("```json"):
                 raw_response = raw_response[7:-3].strip()
            elif raw_response.startswith("```"):
                 raw_response = raw_response[3:-3].strip()

            parsed_json = json.loads(raw_response)
            # Validate schema
            validated_data = AiCopyResponse(**parsed_json)
            return validated_data.model_dump()
        except (json.JSONDecodeError, ValidationError) as e:
            # Fallback or error raising
            return {
                "error": "Failed to generate valid AI copy",
                "details": str(e),
                "raw_output": raw_response
            }

ai_copy_service = AiCopyService()
