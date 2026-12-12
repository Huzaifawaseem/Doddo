import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// In-memory fallback stores for serverless environment
let serverlessContent: any = null;
const serverlessBookings: any[] = [];

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client on Vercel:', err);
  }
}

const ADMIN_PASSWORD = 'huzaifa123';

// Admin Login
app.post('/api/admin/login', (req: Request, res: Response) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    return res.json({
      success: true,
      token: 'huzaifa-admin-token-' + Date.now(),
      message: 'Welcome Admin Huzaifa!',
    });
  }
  return res.status(401).json({
    success: false,
    error: 'Incorrect admin password.',
  });
});

// Admin Content GET
app.get('/api/admin/content', (_req: Request, res: Response) => {
  if (serverlessContent) {
    return res.json(serverlessContent);
  }
  return res.json({ default: true });
});

// Admin Content POST
app.post('/api/admin/content', (req: Request, res: Response) => {
  const newContent = req.body;
  serverlessContent = newContent;
  return res.json({ success: true, message: 'Content saved successfully' });
});

// Admin Reset
app.post('/api/admin/reset', (_req: Request, res: Response) => {
  serverlessContent = null;
  return res.json({ success: true, message: 'Content reset to default' });
});

// Image Upload Endpoint (returns base64 data URI for serverless persistence)
app.post('/api/admin/upload', (req: Request, res: Response) => {
  try {
    const { fileData } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: 'No file data received' });
    }
    // In serverless environments without persistent local disk, returning the data URI ensures immediate persistence in content state
    return res.json({
      success: true,
      url: fileData,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Bookings
app.get('/api/admin/bookings', (_req: Request, res: Response) => {
  return res.json({ success: true, bookings: serverlessBookings });
});

app.post('/api/book', (req: Request, res: Response) => {
  const { name, phone, email, service, therapist, date, time, message } = req.body;

  if (!name || !phone || !service || !date) {
    return res.status(400).json({ error: 'Please provide name, phone, service, and date.' });
  }

  const bookingId = 'RMS-' + Math.floor(100000 + Math.random() * 900000);
  const newBooking = {
    id: bookingId,
    name,
    phone,
    email: email || '',
    service,
    therapist: therapist || 'Any Available Specialist',
    date,
    time: time || '14:00',
    message: message || '',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  serverlessBookings.unshift(newBooking);

  const spaPhone = serverlessContent?.contact?.phone || '+92 322 2368393';
  const cleanPhone = spaPhone.replace(/[^0-9]/g, '');

  const whatsAppText = encodeURIComponent(
    `Hello Royal Massage Spa! I booked an appointment via your website:\n` +
    `• Booking ID: ${bookingId}\n` +
    `• Name: ${name}\n` +
    `• Service: ${service}\n` +
    `• Therapist: ${newBooking.therapist}\n` +
    `• Date & Time: ${date} at ${newBooking.time}\n` +
    `• Phone: ${phone}\n` +
    (message ? `• Note: ${message}\n` : '') +
    `Please confirm my slot. Thank you!`
  );

  const whatsappUrl = `https://wa.me/${cleanPhone || '923222368393'}?text=${whatsAppText}`;

  return res.json({
    success: true,
    bookingId,
    booking: newBooking,
    whatsappUrl,
    message: 'Your appointment request has been received. Our concierge will contact you shortly.',
  });
});

// AI Chat
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const spaName = serverlessContent?.contact?.name || 'Royal Massage Spa';
    const spaPhone = serverlessContent?.contact?.displayPhone || '0322 2368393';
    const spaAddress = serverlessContent?.contact?.address || 'DHA Badar Commercial, Phase 5, Karachi, Pakistan';

    const dynamicKnowledge = `
You are the official AI Wellness Concierge for "${spaName}".
Location: ${spaAddress}
Phone / WhatsApp: ${spaPhone}
Operating Hours: 12:00 PM – 11:00 PM daily.

Services: Full Body (PKR 7,000), Swedish (PKR 7,000), Deep Tissue (PKR 7,000), Thai (PKR 7,000), Hot Stone (PKR 6,000), Couples (PKR 14,000), Chinese (PKR 7,000).

Always answer politely, concisely, and warmly. Help the guest select the right therapy or book an appointment.
`;

    if (aiClient) {
      try {
        const response = await aiClient.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: message,
          config: {
            systemInstruction: dynamicKnowledge,
          },
        });
        const reply = response.text || `Welcome to ${spaName}! Please call or WhatsApp us at ${spaPhone}.`;
        return res.json({ reply });
      } catch (geminiError) {
        console.error('Gemini error:', geminiError);
      }
    }

    const lower = message.toLowerCase();
    let fallbackReply = `Welcome to ${spaName}! We offer professional massage therapies in DHA Karachi. How can I assist you today?`;

    if (lower.includes('price') || lower.includes('cost') || lower.includes('rate') || lower.includes('pkr')) {
      fallbackReply = `Our treatments start from PKR 6,000 (Hot Stone) to PKR 7,000 (Swedish, Thai, Deep Tissue, Full Body) and PKR 14,000 for Couples Massage in our private suite.`;
    } else if (lower.includes('where') || lower.includes('location') || lower.includes('address') || lower.includes('dha')) {
      fallbackReply = `We are located at ${spaAddress}. Open daily from 12:00 PM to 11:00 PM.`;
    } else if (lower.includes('couple') || lower.includes('couples')) {
      fallbackReply = `Our Couples Massage is PKR 14,000 for 60-90 minutes with two dedicated therapists in our private serene suite.`;
    } else if (lower.includes('book') || lower.includes('appointment')) {
      fallbackReply = `You can book right here using the 'Book Your Massage' button, or contact us directly on WhatsApp at ${spaPhone}.`;
    }

    return res.json({ reply: fallbackReply });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/newsletter', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  return res.json({ success: true, message: 'Thank you for subscribing!' });
});

export default app;
