import { wordCount } from './scoring';
import type { SpeakingTask, WritingTask } from './types';

export const speakingTaskText = (s: SpeakingTask) => {
  if (s.part === 1) return (s.topics || []).map((t) => `Topic: ${t.topic}\n${t.qs.map((q) => `- ${q}`).join('\n')}`).join('\n');
  if (s.part === 2) return `Situation: ${s.situation}\nOptions: ${(s.options || []).join('; ')}`;
  return `Topic: ${s.topic}\nIdeas: ${(s.ideas || []).join('; ')}; your own ideas\nFollow-up questions:\n${(s.follow || []).map((q) => `- ${q}`).join('\n')}`;
};

export const writingPrompt = (t: WritingTask, answer: string) => `Bạn là giám khảo VSTEP bậc 3–5. Hãy chấm bài Writing Task ${t.task} dưới đây trên thang 0–10 (làm tròn 0,5).
Chấm theo 4 tiêu chí: hoàn thành yêu cầu đề; bố cục và liên kết; từ vựng; ngữ pháp.
Yêu cầu tối thiểu: ${t.task === 1 ? 120 : 250} từ (bài này ${wordCount(answer)} từ).
Trả lời bằng tiếng Việt: điểm từng tiêu chí, điểm chung, lỗi cụ thể kèm cách sửa, và một bản viết lại tốt hơn.

ĐỀ BÀI:
${t.prompt}

BÀI LÀM:
${answer}`;

export const speakingPrompt = (tasks: SpeakingTask[]) => `Bạn là giám khảo VSTEP bậc 3–5. Tôi gửi kèm file ghi âm (hoặc bản chép lời) bài Speaking của tôi.
Hãy chấm trên thang 0–10 (làm tròn 0,5) theo 5 tiêu chí: ngữ pháp; từ vựng; phát âm; độ trôi chảy; phát triển và tổ chức ý.
Nếu bạn chỉ có bản chép lời thì nói rõ là không chấm được phát âm và độ trôi chảy.
Trả lời bằng tiếng Việt: điểm từng tiêu chí, điểm chung và cách cải thiện.

ĐỀ:
${tasks.map((t) => `PART ${t.part}\n${speakingTaskText(t)}`).join('\n\n')}`;
