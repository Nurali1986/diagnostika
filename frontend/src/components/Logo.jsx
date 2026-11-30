import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link className="logo" to="/" title="Barcha diagnostikalar">
      <svg viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg" aria-label="Tizim Markaz">
        <path fill="#2F62EE" fillRule="evenodd" d="M4,0 H96 A4,4 0 0 1 100,4 V72 A6,6 0 0 1 98,76 L88,87 A5,5 0 0 1 80,87 L72,78 A7,7 0 0 0 66,76 H34 A7,7 0 0 0 28,78 L20,87 A5,5 0 0 1 12,87 L2,76 A6,6 0 0 1 0,72 V4 A4,4 0 0 1 4,0 Z M14,14 H35 C41,14 43,29 50,29 C57,29 59,14 65,14 H86 V62 C78,62 72,64 68,68 L50,85 L32,68 C28,64 22,62 14,62 Z" />
      </svg>
      <b>Tizim<span>Markaz</span></b>
    </Link>
  );
}
