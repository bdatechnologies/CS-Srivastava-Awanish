import { Booth, boothShareText, dirUrl, mapUrl, wa } from "@/lib/data";
import { Nav, Pin, WhatsApp } from "./Icons";

export default function BoothCard({ b, extra }: { b: Booth; extra?: React.ReactNode }) {
  return (
    <article className="booth">
      <div className="booth-top">
        <span className="code">{b.code}</span>
        <div className="booth-text">
          <h3>{b.name}</h3>
          <p>{b.address}</p>
        </div>
        {extra}
      </div>
      <div className="booth-meta">
        <span className={b.twoDay ? "tag two" : "tag"}>{b.twoDay ? "17 & 18 Dec" : "18 Dec"}</span>
        <div className="booth-actions">
          <a className="btn sm ghost" href={mapUrl(b)} target="_blank" rel="noopener"><Pin size={14} />Map</a>
          <a className="btn sm navy" href={dirUrl(b)} target="_blank" rel="noopener"><Nav size={14} />Directions</a>
          <a className="btn sm wa" href={wa(boothShareText(b))} target="_blank" rel="noopener" aria-label={`Share booth ${b.code} on WhatsApp`}><WhatsApp size={14} /></a>
        </div>
      </div>
    </article>
  );
}
