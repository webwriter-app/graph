import type { Rows } from '../model/formats';

/** The text of every cell of every row of the tables in the fragment. */
export function rowsOf(fragment: DocumentFragment): Rows {
    return Array.from(fragment.querySelectorAll('tr'), (row) => Array.from(row.querySelectorAll('th, td'), (cell) => cell.textContent?.trim() ?? ''));
}

/** A table whose first row and first column are headers. */
export function tableOf(doc: Document, rows: Rows): HTMLTableElement {
    const [header, ...body] = rows;
    const table = doc.createElement('table');
    const line = (texts: string[], rowHeader: boolean) => {
        const row = doc.createElement('tr');
        texts.forEach((text, i) => {
            const cell = doc.createElement(!rowHeader || i === 0 ? 'th' : 'td');
            if (cell.localName === 'th') cell.scope = rowHeader ? 'row' : 'col';
            cell.textContent = text;
            row.append(cell);
        });
        return row;
    };
    const head = doc.createElement('thead');
    head.append(line(header, false));
    const tbody = doc.createElement('tbody');
    tbody.append(...body.map((row) => line(row, true)));
    table.append(head, tbody);
    return table;
}
