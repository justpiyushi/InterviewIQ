import { Link } from "react-router";
import Icon from "./Icon.jsx";

export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="brand">
      <span className="brand__mark"><Icon name="logo" size={22} /></span>
      <span>Interview<span className="brand__accent">IQ</span></span>
    </Link>
  );
}
