import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';

// Instanciação segura do SDK do Gemini
const apiKey = process.env.GEMINI_API_KEY || '';
const modelName = process.env.GEMINI_MODEL_NAME || 'gemini-2.0-flash'; // Fallback estável se gemini-3.1-flash-lite não estiver disponível

const genAI = new GoogleGenerativeAI(apiKey);

// Helper para obter o MimeType do áudio com base na extensão
function getMimeType(url: string): string {
  const cleanUrl = url.split('?')[0].toLowerCase();
  if (cleanUrl.endsWith('.wav')) return 'audio/wav';
  if (cleanUrl.endsWith('.ogg')) return 'audio/ogg';
  return 'audio/mpeg'; // default para mp3
}

export async function POST(request: NextRequest) {
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Configuração da API Key do Gemini está ausente no servidor.' },
        { status: 500 }
      );
    }

    const { audioUrl } = await request.json();

    if (!audioUrl) {
      return NextResponse.json(
        { error: 'A URL do áudio é obrigatória.' },
        { status: 400 }
      );
    }

    // 1. Download do áudio do Supabase Storage
    const response = await fetch(audioUrl);
    if (!response.ok) {
      return NextResponse.json(
        { error: `Falha ao baixar o áudio do storage: ${response.statusText}` },
        { status: 400 }
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = getMimeType(audioUrl);

    // 2. Inicialização do modelo com JSON Schema estruturado
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            transcricao_crua: { 
              type: SchemaType.STRING, 
              description: 'A transcrição literal e completa de todo o áudio da reunião.' 
            },
            hotel_mencionado: { 
              type: SchemaType.STRING, 
              description: 'Nome específico do hotel hoteleiro atendido pela Hogrow que foi mencionado no áudio. Se nenhum hotel específico for mencionado ou não houver dados claros, retorne null.' 
            },
            resumo_topicos: {
              type: SchemaType.OBJECT,
              properties: {
                participantes: { 
                  type: SchemaType.ARRAY, 
                  items: { type: SchemaType.STRING },
                  description: 'Lista de pessoas identificadas que participaram ou foram citadas. Use nomes genéricos como Cliente 1 ou Atendente se os nomes reais forem confusos ou inaudíveis.'
                },
                necessidades: { 
                  type: SchemaType.ARRAY, 
                  items: { type: SchemaType.STRING },
                  description: 'Lista com as dores, necessidades e problemas relatados em relação à hotelaria e serviços.'
                },
                propostas: { 
                  type: SchemaType.ARRAY, 
                  items: { type: SchemaType.STRING },
                  description: 'Lista de soluções, propostas comerciais ou ofertas apresentadas durante a conversa.'
                },
                proximos_passos: { 
                  type: SchemaType.ARRAY, 
                  items: { type: SchemaType.STRING },
                  description: 'Lista de tarefas e combinados futuros decorrentes da visita.'
                },
              },
              required: ['participantes', 'necessidades', 'propostas', 'proximos_passos'],
            }
          },
          required: ['transcricao_crua', 'resumo_topicos', 'hotel_mencionado']
        }
      }
    });

    // 3. Prompt de análise focado em negócios hoteleiros da Hogrow
    const prompt = `
      Você é um especialista em transcrição e análise comercial de reuniões hoteleiras para a HoGrow.
      Analise o arquivo de áudio fornecido e realize as seguintes ações:
      1. Transcreva o áudio de forma fiel e completa na propriedade 'transcricao_crua'.
      2. Identifique se algum hotel da rede atendida foi mencionado no áudio (exemplos: hotéis, pousadas, redes). Preencha em 'hotel_mencionado'.
      3. Extraia os participantes envolvidos, as principais dores/necessidades do hotel, as propostas comerciais apresentadas e as próximas ações acordadas, preenchendo as respectivas propriedades de 'resumo_topicos'.
      4. Se o áudio estiver com ruídos ou os nomes forem inaudíveis, use nomes substitutos elegantes e genéricos como "Cliente 1", "Atendente 2", etc.
    `;

    // 4. Chamada da API do Gemini
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Audio,
          mimeType: mimeType
        }
      }
    ]);

    const resultText = result.response.text();
    const data = JSON.parse(resultText);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Erro na transcrição via Gemini:', error);
    return NextResponse.json(
      { error: error?.message || 'Ocorreu um erro interno ao processar a transcrição com a IA.' },
      { status: 500 }
    );
  }
}
