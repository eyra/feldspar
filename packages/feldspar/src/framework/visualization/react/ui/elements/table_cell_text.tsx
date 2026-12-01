import React, { JSX, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@novasoftwarefoundation/prism-react'
import TextBundle from '../../../../text_bundle'
import { Translator } from '../../../../translator'

interface Props {
  text: string
  field: string
  locale: string
}

export const TableCellText = ({ text, field, locale }: Props): JSX.Element => {
  const previewRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [clipped, setClipped] = useState(false)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const preview = previewRef.current
    if (preview === null) return

    let active = true
    const measure = (): void => {
      if (!active) return
      // Only read layout here: this also runs as a ResizeObserver callback, and changing layout
      // there (such as lifting the clamp to measure) makes the browser report a ResizeObserver loop.
      // Glyph overflow can increase scrollHeight by a few pixels without hiding any lines (at most
      // 2px measured); a hidden line adds a full line height. Glyphs sticking out by half a line
      // or more would also show the reader.
      const overflow = preview.scrollHeight - preview.clientHeight
      // Desktop and mobile tables are both mounted; measure only visible cells.
      const visible = preview.clientWidth > 0
      setClipped(visible && overflow > 0 && overflow >= lineHeight(preview) / 2)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(preview)
    if (document.fonts.status === 'loading') void document.fonts.ready.then(measure)

    return () => {
      active = false
      observer.disconnect()
    }
  }, [text])

  return (
    <div className='min-w-0 font-tablerow text-tablerow text-on-surface'>
      <div ref={previewRef} className='table-text-preview'>{text}</div>
      {clipped && (
        <Button
          ref={element => { triggerRef.current = element as HTMLButtonElement | null }}
          variant='link'
          type='button'
          className='table-text-action text-primary underline text-left'
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          {Translator.translate(readFullText, locale)}
        </Button>
      )}
      {open && (
        <FullTextDialog
          text={text}
          field={field}
          locale={locale}
          onClose={() => {
            setOpen(false)
            triggerRef.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </div>
  )
}

function lineHeight (element: HTMLElement): number {
  const style = getComputedStyle(element)
  return parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2 || 0
}

const FullTextDialog = ({ text, field, locale, onClose }: Props & { onClose: () => void }): JSX.Element => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const hasField = field.trim().length > 0
  const fullTextLabel = Translator.translate(fullText, locale)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return

    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()

    return () => {
      document.body.style.overflow = overflow
    }
  }, [])

  // A portal keeps the dialog visible if the responsive table switches while open.
  return createPortal(
    <dialog ref={dialogRef} className='table-text-dialog text-on-surface bg-surface-bright border border-surface-container-high shadow-dialog' aria-labelledby={titleId} onClose={onClose}>
      <header className='table-text-dialog-header border-b border-surface-container-high'>
        <h2 id={titleId} className='min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-1 [overflow-wrap:anywhere]'>
          <span className='min-w-0 font-title6 text-title6'>{hasField ? field : fullTextLabel}</span>
          {hasField && (
            <>
              {' '}
              <span className='font-caption text-caption text-on-surface-variant'>{fullTextLabel}</span>
            </>
          )}
        </h2>
        <Button
          type='button'
          variant='text'
          padded={false}
          autoFocus
          className='table-text-action shrink-0 text-primary font-button text-buttonsmall'
          onClick={() => dialogRef.current?.close()}
        >
          {Translator.translate(close, locale)}
        </Button>
      </header>
      <div className='table-text-dialog-body font-body text-bodysmall' tabIndex={0}>{text}</div>
    </dialog>,
    document.body
  )
}

const readFullText = new TextBundle()
  .add('en', 'Read full text')
  .add('de', 'Vollständigen Text lesen')
  .add('it', 'Leggi il testo completo')
  .add('es', 'Leer el texto completo')
  .add('nl', 'Lees volledige tekst')
  .add('ro', 'Citiți textul complet')
  .add('lt', 'Skaityti visą tekstą')

const fullText = new TextBundle()
  .add('en', 'Full text')
  .add('de', 'Vollständiger Text')
  .add('it', 'Testo completo')
  .add('es', 'Texto completo')
  .add('nl', 'Volledige tekst')
  .add('ro', 'Text complet')
  .add('lt', 'Visas tekstas')

const close = new TextBundle()
  .add('en', 'Close')
  .add('de', 'Schließen')
  .add('it', 'Chiudi')
  .add('es', 'Cerrar')
  .add('nl', 'Sluiten')
  .add('ro', 'Închideți')
  .add('lt', 'Uždaryti')
