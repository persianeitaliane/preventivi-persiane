import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const PRICE_TABLE = {
  RAL: {
    F: { 1: { minMq: 1.5, price: 200 }, 2: { minMq: 2.0, price: 210 }, 3: { minMq: 2.5, price: 220 }, 4: { minMq: 3.5, price: 230 } },
    PF: { 1: { minMq: 2.0, price: 200 }, 2: { minMq: 2.5, price: 210 }, 3: { minMq: 3.5, price: 220 }, 4: { minMq: 4.5, price: 230 } },
  },
  RENOLIT: {
    F: { 1: { minMq: 2.0, price: 235 }, 2: { minMq: 2.5, price: 245 }, 3: { minMq: 3.2, price: 255 }, 4: { minMq: 3.8, price: 265 } },
    PF: { 1: { minMq: 2.5, price: 235 }, 2: { minMq: 3.0, price: 245 }, 3: { minMq: 3.8, price: 255 }, 4: { minMq: 4.8, price: 265 } },
  },
};

function transportCost(totalPieces) {
  if (totalPieces <= 0) return 0;
  if (totalPieces <= 5) return 250;
  if (totalPieces <= 10) return 250 + (totalPieces - 5) * 30;
  return 250 + 5 * 30 + (totalPieces - 10) * 25;
}

function formatEUR(n) {
  return n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
}

export default function PreventiviClienteFinale() {
  const [cliente, setCliente] = useState({ nome: '', cognome: '', citta: '', email: '', telefono: '' });
  const [ante, setAnte] = useState(1);
  const [tipologia, setTipologia] = useState('F');
  const [colore, setColore] = useState('RAL');
  const [larghezza, setLarghezza] = useState(900);
  const [altezza, setAltezza] = useState(1400);
  const [quantita, setQuantita] = useState(1);
  const [spagnoletta, setSpagnoletta] = useState(false);
  const [serratura, setSerratura] = useState(false);
  const [genovese, setGenovese] = useState(false);
  const [bandelle, setBandelle] = useState(0);
  const [imballo, setImballo] = useState('STANDARD');
  const [posa, setPosa] = useState(false);

  const result = useMemo(() => {
    const area = (larghezza * altezza) / 1_000_000;
    const data = PRICE_TABLE[colore][tipologia][ante];
    const mqFatturati = Math.max(area, data.minMq);
    const base = mqFatturati * data.price * quantita;

    let extra = 0;
    if (spagnoletta) extra += 45 * quantita;
    if (serratura) extra += 150 * quantita;
    if (genovese) extra += 220 * quantita;
    if (bandelle > 0) extra += 4 * bandelle;
    if (posa) extra += 100 * quantita;

    const merce = base + extra;
    const sconto = merce * 0.15 * -1;
    const netto = merce + sconto;

    const trasporto = transportCost(quantita);
    const imballoCost = imballo === 'STANDARD' ? 40 : 80;

    const imponibile = netto + trasporto + imballoCost;
    const iva = imponibile * 0.22;
    const totale = imponibile + iva;

    return { merce, sconto, netto, trasporto, imballoCost, imponibile, iva, totale };
  }, [ante, tipologia, colore, larghezza, altezza, quantita, spagnoletta, serratura, genovese, bandelle, imballo, posa]);

  const generaPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Preventivo Ufficiale – Persiane Italiane', 14, 20);

    doc.setFontSize(12);
    doc.text(`Cliente: ${cliente.nome} ${cliente.cognome}`, 14, 35);
    doc.text(`Città: ${cliente.citta}`, 14, 42);
    doc.text(`Email: ${cliente.email} | Tel: ${cliente.telefono}`, 14, 49);

    doc.autoTable({
      startY: 60,
      head: [['Descrizione', 'Importo']],
      body: [
        ['Totale merce (listino)', formatEUR(result.merce)],
        ['Sconto Promozione Cliente (-15%)', formatEUR(result.sconto)],
        ['Netto merce', formatEUR(result.netto)],
        ['Trasporto', formatEUR(result.trasporto)],
        ['Imballo', formatEUR(result.imballoCost)],
        ['IVA 22%', formatEUR(result.iva)],
        ['TOTALE', formatEUR(result.totale)],
      ],
    });

    doc.text('Garanzia 10 anni – Consegna in 4 settimane – Soddisfatto o rimborsato', 14, doc.lastAutoTable.finalY + 20);
    doc.save('preventivo_persiane.pdf');
  };

  return (
    <div className='max-w-4xl mx-auto p-6 space-y-6'>
      <h1 className='text-3xl font-bold mb-4 text-center flex items-center justify-center gap-3'>
        <img src='/logo.png' alt='Logo' className='h-10'/>
        Preventivo Persiane in Alluminio
      </h1>
      <div className='grid gap-4'>
        <input placeholder='Nome' value={cliente.nome} onChange={(e) => setCliente({ ...cliente, nome: e.target.value })}/>
        <input placeholder='Cognome' value={cliente.cognome} onChange={(e) => setCliente({ ...cliente, cognome: e.target.value })}/>
        <input placeholder='Città' value={cliente.citta} onChange={(e) => setCliente({ ...cliente, citta: e.target.value })}/>
        <input placeholder='Email' value={cliente.email} onChange={(e) => setCliente({ ...cliente, email: e.target.value })}/>
        <input placeholder='Telefono' value={cliente.telefono} onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}/>
        <select value={tipologia} onChange={(e) => setTipologia(e.target.value)}>
          <option value='F'>F (Finestra)</option>
          <option value='PF'>PF (Porta Finestra)</option>
        </select>
        <select value={ante} onChange={(e) => setAnte(Number(e.target.value))}>
          {[1,2,3,4].map(n => <option key={n} value={n}>{n} Ante</option>)}
        </select>
        <select value={colore} onChange={(e) => setColore(e.target.value)}>
          <option value='RAL'>RAL Standard</option>
          <option value='RENOLIT'>Renolit</option>
        </select>
        <input type='number' value={larghezza} onChange={(e) => setLarghezza(Number(e.target.value))} placeholder='Larghezza (mm)'/>
        <input type='number' value={altezza} onChange={(e) => setAltezza(Number(e.target.value))} placeholder='Altezza (mm)'/>
        <input type='number' value={quantita} min={1} onChange={(e) => setQuantita(Number(e.target.value))} placeholder='Quantità'/>
        <label><input type='checkbox' checked={spagnoletta} onChange={(e) => setSpagnoletta(e.target.checked)}/> Spagnoletta (+€45/pezzo)</label>
        <label><input type='checkbox' checked={serratura} onChange={(e) => setSerratura(e.target.checked)}/> Maniglia con serratura (+€150/pezzo)</label>
        <label><input type='checkbox' checked={genovese} onChange={(e) => setGenovese(e.target.checked)}/> Sportello alla genovese (+€220/pezzo)</label>
        <label>Bandelle (q.tà × €4) <input type='number' min={0} value={bandelle} onChange={(e) => setBandelle(Number(e.target.value))}/></label>
        <label><input type='checkbox' checked={posa} onChange={(e) => setPosa(e.target.checked)}/> Posa in opera (+€100/pezzo)</label>
        <select value={imballo} onChange={(e) => setImballo(e.target.value)}>
          <option value='STANDARD'>Imballo Standard (€40)</option>
          <option value='MAGGIORATO'>Imballo Maggiorato (€80)</option>
        </select>
      </div>
      <div className='p-4 border rounded'>
        <div>Totale merce: {formatEUR(result.merce)}</div>
        <div>Sconto Promo Cliente (-15%): {formatEUR(result.sconto)}</div>
        <div>Netto: {formatEUR(result.netto)}</div>
        <div>Trasporto: {formatEUR(result.trasporto)}</div>
        <div>Imballo: {formatEUR(result.imballoCost)}</div>
        <div>IVA 22%: {formatEUR(result.iva)}</div>
        <div className='text-2xl font-bold'>Totale: {formatEUR(result.totale)}</div>
      </div>
      <button onClick={generaPDF} className='mt-4 p-2 bg-blue-600 text-white rounded'>📄 Scarica Preventivo in PDF</button>
    </div>
  );
}