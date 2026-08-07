import axios from 'axios';
import config from '../../config/index.js';
import AiExtraction from '../../models/AiExtraction.js';
import { ValidationError } from '../../middleware/errorHandler.js';

const toDataUrl = (file) => {
  const base64 = file.buffer.toString('base64');
  return `data:${file.mimetype};base64,${base64}`;
};

const buildExtractionPrompt = () => {
  return `
You are a document data extraction system for a tractor invoice generator.

You are receiving exactly 3 images in this order:

IMAGE 1: Aadhaar Card Front
IMAGE 2: Aadhaar Card Back
IMAGE 3: Tractor Manufacturer / Chassis Plate

YOUR TASK:
Extract ONLY information that is clearly visible in these images.
The extracted information will be used to auto-fill an editable tractor invoice.
A human user will verify all information before the final invoice is generated.

IMPORTANT RULES:
1. Never guess, assume, calculate, or invent any value.
2. If any value is missing, blank, unclear, partially visible, or unreadable, return null for that field.
3. Do NOT extract or return the Aadhaar number under any circumstances.
4. CUSTOMER MOBILE NUMBER: If a customer mobile number is clearly visible on either Aadhaar image, extract it as mobileNumber. Copy exactly as visible. If no mobile number is clearly visible, return null.
5. CUSTOMER NAME: Extract exactly as printed on the Aadhaar card.
6. FATHER OR HUSBAND NAME: Extract only if clearly visible. Otherwise return null.
7. ADDRESS: Extract the complete address exactly from the Aadhaar address section. Also extract village/post office, tehsil, district, state and PIN code separately if clearly identifiable.
8. ENGINE NUMBER: Copy exactly as visible on the tractor plate.
9. CHASSIS NUMBER: Copy exactly as visible on the tractor plate.
10. For Engine Number and Chassis Number, be extremely careful with similar characters: O vs 0, I vs 1, S vs 5, B vs 8, G vs 6, Z vs 2.
11. manufacturingYear must ONLY be returned if an actual numeric year like 2024, 2025, 2026 is clearly visible. Do not interpret letters or codes as year.
12. powerKW must be copied exactly from "Max PTO Power kW" field. Do not calculate or infer.
13. Do not return markdown, code blocks, or explanations.
14. Return ONLY valid JSON.

Return exactly this JSON structure:
{
  "customer": {
    "name": null,
    "fatherOrHusbandName": null,
    "dateOfBirth": null,
    "gender": null,
    "mobileNumber": null,
    "address": null,
    "villageOrPostOffice": null,
    "tehsil": null,
    "district": null,
    "state": null,
    "pincode": null
  },
  "tractor": {
    "manufacturer": null,
    "model": null,
    "engineNumber": null,
    "chassisNumber": null,
    "manufacturingYear": null,
    "powerKW": null
  }
}
`.trim();
};

const callNvidiaVision = async (images) => {
  const content = [
    { type: 'text', text: buildExtractionPrompt() },
    ...images.map((img) => ({
      type: 'image_url',
      image_url: { url: toDataUrl(img) },
    })),
  ];

  const response = await axios.post(
    `${config.nvidia.baseUrl}/chat/completions`,
    {
      model: config.nvidia.model,
      messages: [{ role: 'user', content }],
      max_tokens: config.nvidia.maxTokens,
      temperature: config.nvidia.temperature,
      top_p: 1,
      stream: false,
    },
    {
      headers: {
        Authorization: `Bearer ${config.nvidia.apiKey}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    }
  );

  return response.data.choices?.[0]?.message?.content || '';
};

export const extractInvoiceData = async ({ aadhaarFront, aadhaarBack, chassisPlate, dealerId, userId }) => {
  try {
    const rawContent = await callNvidiaVision([aadhaarFront, aadhaarBack, chassisPlate]);

    let extractedData;
    try {
      const cleaned = rawContent
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      extractedData = JSON.parse(cleaned);
    } catch {
      // Store failed extraction attempt
      await AiExtraction.create({
        dealer: dealerId,
        extractedData: { customer: {}, tractor: {} },
        rawResponse: rawContent,
        status: 'failed',
        errorMessage: 'AI returned invalid JSON',
        extractedBy: userId,
      });

      throw new ValidationError('AI extraction failed. Please try again or enter details manually.');
    }

    // Store successful extraction (only structured data, no images)
    await AiExtraction.create({
      dealer: dealerId,
      extractedData,
      rawResponse: null, // Don't store raw response permanently
      status: 'success',
      extractedBy: userId,
    });

    return extractedData;
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }

    console.error('AI Extraction Error:', error.response?.data || error.message);

    // Log failed extraction
    await AiExtraction.create({
      dealer: dealerId,
      extractedData: { customer: {}, tractor: {} },
      status: 'failed',
      errorMessage: error.message || 'AI service unavailable',
      extractedBy: userId,
    });

    throw new ValidationError('AI extraction service unavailable. Please enter details manually.');
  }
};