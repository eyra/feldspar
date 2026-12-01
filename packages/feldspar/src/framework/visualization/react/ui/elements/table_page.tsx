import React, { JSX } from 'react'
import { PropsUITablePage, PropsUITableRow, PropsUITableHead, PropsUITableCell } from '../../../../types/elements'
import { Weak } from '../../../../helpers'
import { CheckBox } from './check_box'
import TextBundle from '../../../../text_bundle'
import { Translator } from '../../../../translator'
import { TableCellText } from './table_cell_text'

type Props = Weak<PropsUITablePage> & TableContext

export interface TableContext {
  id: string
  edit: boolean
  selected: string[]
  locale: string
  onChange: (selected: string[]) => void
}

export const TablePage = ({ head, rows, id, edit, selected, locale, onChange }: Props): JSX.Element => {
  const copy = prepareCopy(locale)
  const totalWidth = head.widths?.reduce((total, width) => total + width, 0) ?? 0
  const widths = totalWidth > 0 ? head.widths?.map((width) => `${(width / totalWidth) * 100}%`) : undefined

  function renderHeadRow (props: Weak<PropsUITableHead>): JSX.Element {
    return (
      <tr>
        {edit ? renderHeadCheck() : ''}
        {props.cells.map((cell, index) => renderHeadCell(cell, index))}
      </tr>
    )
  }

  function renderHeadCheck (): JSX.Element {
    const headSelected = selected.length > 0 && selected.length === rows.length
    return (
      <td key='check-head' className='pl-4 w-10'>
        <CheckBox ariaLabel={Translator.translate(selectAll, locale)} id='-1' selected={headSelected} onSelect={() => handleSelectHead()} />
      </td>
    )
  }

  function renderHeadCell (props: Weak<PropsUITableCell>, index: number): JSX.Element {
    const width = widths?.[index]
    return (
      <th key={`${index}`} className='h-12 px-4 text-left' style={width === undefined ? undefined : { width }}>
        <div className='font-tablehead text-tablerow text-on-surface [overflow-wrap:anywhere]'>{props.text}</div>
      </th>
    )
  }

  function renderRows (): JSX.Element[] {
    return rows.map((row, index) => renderRow(row, index))
  }

  function renderRow (row: PropsUITableRow, rowIndex: number): JSX.Element {
    return (
      <tr key={`${rowIndex}`} className='hover:bg-surface-container-low'>
        {edit ? renderRowCheck(row.id) : ''}
        {row.cells.map((cell, cellIndex) => renderRowCell(cell, cellIndex))}
      </tr>
    )
  }

  function renderRowCheck (rowId: string): JSX.Element {
    const rowSelected = selected.includes(rowId)
    return (
      <td key={`check-${rowId}`} className='pl-4'>
        <CheckBox ariaLabel={`${Translator.translate(selectRow, locale)} ${rowId}`} id={rowId} selected={rowSelected} onSelect={() => handleSelectRow(rowId)} />
      </td>
    )
  }

  function renderRowCell ({ text }: Weak<PropsUITableCell>, cellIndex: number): JSX.Element {
    const body = isValidHttpUrl(text)
      ? renderRowLink(text)
      : <TableCellText text={text} field={head.cells[cellIndex]?.text ?? ''} locale={locale} />

    return (
      <td key={`${cellIndex}`} className='h-12 px-4 py-2'>
        {body}
      </td>
    )
  }


  function renderRowLink (href: string): JSX.Element {
    return (
      <div className='font-tablerow text-tablerow text-primary underline'>
        <a href={href} target='_blank' rel='noreferrer' title={href}>{copy.link}</a>
      </div>
    )
  }

  function isValidHttpUrl (value: string): boolean {
    let url
    try {
      url = new URL(value)
    } catch (_) {
      return false
    }
    return url.protocol === 'http:' || url.protocol === 'https:'
  }

  function handleSelectHead (): void {
    const allRowsSelected = selected.length === rows.length
    if (allRowsSelected) {
      handleSelectNone()
    } else {
      handleSelectAll()
    }
  }

  function handleSelectRow (rowId: string): void {
    const newSelected = selected.slice(0)
    const index = newSelected.indexOf(rowId)
    if (index === -1) {
      newSelected.push(rowId)
    } else {
      newSelected.splice(index, 1)
    }

    onChange(newSelected)
  }

  function handleSelectAll (): void {
    const newSelected = rows.map((row) => row.id)
    onChange(newSelected)
  }

  function handleSelectNone (): void {
    onChange([])
  }

  function prepareCopy (locale: string): Copy {
    return {
      link: Translator.translate(link, locale)
    }
  }

  return (
    <table data-testid={`table-${id}`} className='w-full text-on-surface table-fixed divide-y divide-surface-container-high'>
      <thead>
        {renderHeadRow(head)}
      </thead>
      <tbody className='divide-y divide-surface-container-high'>
        {renderRows()}
      </tbody>
    </table>
  )
}

interface Copy {
  link: String
}

const link = new TextBundle()
  .add("en", "Visit URL")
  .add("de", "URL besuchen")
  .add("it", "Visita URL")
  .add("es", "Visite la URL")
  .add("nl", "Bezoek URL")
  .add("ro", "Vizitați URL-ul")
  .add("lt", "Aplankyti URL");

const selectAll = new TextBundle().add('en', 'Select all rows').add('nl', 'Selecteer alle rijen').add('de', 'Alle Zeilen auswählen').add('it', 'Seleziona tutte le righe').add('es', 'Seleccionar todas las filas').add('ro', 'Selectează toate rândurile').add('lt', 'Pasirinkti visas eilutes')
const selectRow = new TextBundle().add('en', 'Select row').add('nl', 'Selecteer rij').add('de', 'Zeile auswählen').add('it', 'Seleziona riga').add('es', 'Seleccionar fila').add('ro', 'Selectează rândul').add('lt', 'Pasirinkti eilutę')
