import Icon from "../../../components/Icon.jsx";

export default function QuestionCard({ item, index }) {
  return (
    <details className="question-card">
      <summary>
        <span className="question-card__index">Q{index + 1}</span>
        <span>{item.question}</span>
        <Icon className="question-card__chevron" name="chevron" size={18} />
      </summary>
      <div className="question-card__body">
        <div><h3>What the interviewer is assessing</h3><p>{item.intention}</p></div>
        <div><h3>Model answer</h3><p>{item.answer}</p></div>
      </div>
    </details>
  );
}
