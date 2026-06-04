import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-green-700 text-white p-4">
      <div className="max-w-6xl mx-auto flex gap-6">
        <Link to="/">Dashboard</Link>
        <Link to="/lahan">Kelola Lahan</Link>
        <Link to="/pohon">Kelola Pohon</Link>
      </div>
    </nav>
  );
}