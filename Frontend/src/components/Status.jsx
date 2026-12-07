import Icon from "./Icon.jsx";

export default function Status({ children, error = false }) {
  return (
    <div className={error ? "status status--error" : "status"} role={error ? "alert" : "status"}>
      {error ? <Icon name="info" size={18} /> : <span className="spinner" aria-hidden="true" />}
      <span>{children}</span>
    </div>
  );
}
