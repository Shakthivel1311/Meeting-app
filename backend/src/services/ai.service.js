const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  /**
   * Generate meeting minutes using GPT-4o
   * @param {Object} meetingData - Meeting information
   * @returns {Object} Generated minutes with summary, decisions, and highlights
   */
  async generateMeetingMinutes(meetingData) {
    try {
      const { title, agenda, chatMessages, collaborativeNotes, participants } = meetingData;

      // Prepare context for GPT-4o
      const context = this.prepareMeetingContext(meetingData);

      const prompt = `You are an AI assistant specialized in generating professional meeting minutes. Analyze the following meeting information and create comprehensive meeting minutes.

Meeting Title: ${title}

Participants: ${participants.map(p => p.user.name).join(', ')}

Agenda Items:
${agenda.map((item, idx) => `${idx + 1}. ${item.title} (Priority: ${item.priority})`).join('\n')}

Collaborative Notes:
${collaborativeNotes || 'No notes available'}

Chat Messages:
${chatMessages.slice(0, 50).map(msg => `${msg.sender?.name}: ${msg.message}`).join('\n')}

Please generate:
1. A concise executive summary (2-3 sentences)
2. Key decisions made (bullet points)
3. Important highlights and discussion points (bullet points)
4. Full detailed meeting minutes in a professional format

Format the response as JSON with the following structure:
{
  "summary": "Executive summary here",
  "keyDecisions": ["decision 1", "decision 2", ...],
  "highlights": ["highlight 1", "highlight 2", ...],
  "fullMinutes": "Detailed minutes in markdown format"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional meeting minutes generator. Generate clear, concise, and well-structured meeting minutes."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content);

      return {
        summary: result.summary,
        keyDecisions: result.keyDecisions || [],
        highlights: result.highlights || [],
        fullMinutes: result.fullMinutes,
        generatedAt: new Date(),
        generatedBy: 'GPT-4o'
      };

    } catch (error) {
      console.error('AI Service Error:', error);
      throw new Error('Failed to generate meeting minutes: ' + error.message);
    }
  }

  /**
   * Generate action items from meeting content
   * @param {Object} meetingData - Meeting information
   * @returns {Array} Suggested action items
   */
  async generateActionItems(meetingData) {
    try {
      const { title, collaborativeNotes, chatMessages, agenda } = meetingData;

      const prompt = `Based on the following meeting information, identify and extract actionable items that need to be completed:

Meeting: ${title}

Notes: ${collaborativeNotes}

Discussion: ${chatMessages.slice(0, 30).map(msg => msg.message).join('. ')}

Agenda: ${agenda.map(item => item.title).join(', ')}

Return a JSON array of action items with the following structure:
[
  {
    "title": "Action item title",
    "description": "Brief description of what needs to be done",
    "priority": "High|Medium|Low",
    "suggestedDeadline": "number of days from now"
  }
]`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an AI assistant that identifies actionable tasks from meeting discussions."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.5,
        max_tokens: 1000,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content);
      return result.actionItems || [];

    } catch (error) {
      console.error('AI Action Items Error:', error);
      throw new Error('Failed to generate action items: ' + error.message);
    }
  }

  /**
   * Summarize chat messages
   * @param {Array} messages - Chat messages
   * @returns {String} Summary
   */
  async summarizeChat(messages) {
    try {
      const chatText = messages.map(msg => `${msg.sender?.name}: ${msg.message}`).join('\n');

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Summarize the following meeting chat into key points."
          },
          {
            role: "user",
            content: chatText
          }
        ],
        temperature: 0.5,
        max_tokens: 500
      });

      return completion.choices[0].message.content;

    } catch (error) {
      console.error('AI Chat Summary Error:', error);
      throw new Error('Failed to summarize chat: ' + error.message);
    }
  }

  prepareMeetingContext(meetingData) {
    return {
      title: meetingData.title,
      date: meetingData.date,
      participants: meetingData.participants?.length || 0,
      agendaItems: meetingData.agenda?.length || 0,
      hasNotes: !!meetingData.collaborativeNotes,
      messageCount: meetingData.chatMessages?.length || 0
    };
  }
}

module.exports = new AIService();
