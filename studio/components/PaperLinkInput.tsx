import { DownloadIcon } from '@sanity/icons'
import { Button, Card, Stack, Text } from '@sanity/ui'
import { useState } from 'react'
import { useDocumentOperation, useFormValue, type StringInputProps } from 'sanity'
import { findDoi, loadPaperDetails, type PaperDetails } from '../lib/paperDetails'

interface Message {
  tone: 'positive' | 'caution'
  text: string
}

const labels: [keyof PaperDetails, string][] = [
  ['title', 'title'],
  ['authors', 'authors'],
  ['journal', 'journal'],
  ['year', 'year'],
  ['abstract', 'summary'],
]

/** The link box with a button that looks the paper up in the public registry and fills in the form. */
export function PaperLinkInput(props: StringInputProps) {
  const id = String(useFormValue(['_id']) ?? '').replace(/^drafts\./, '')
  const savedSummary = useFormValue(['abstract'])
  const { patch } = useDocumentOperation(id, 'scholarlyWork')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  const fillIn = async () => {
    const doi = findDoi(props.value ?? '')
    if (!doi) {
      setMessage({
        tone: 'caution',
        text: 'This link does not contain the number of the paper. Look on the page of the paper for a link that starts with https://doi.org/ and paste that one. Or type the details below.',
      })
      return
    }
    setIsLoading(true)
    setMessage(null)
    try {
      const details = await loadPaperDetails(doi)
      if (!details) {
        setMessage({
          tone: 'caution',
          text: 'This paper is not in the public registry. Check the link, or type the details below.',
        })
        return
      }
      // Keep a summary that the client has already written
      if (savedSummary) delete details.abstract
      patch.execute([{ set: details }])
      const missing = labels.filter(([key]) => !details[key] && !(key === 'abstract' && savedSummary))
      setMessage({
        tone: 'positive',
        text: `Filled in. Please check everything before you publish.${
          missing.length > 0 ? ` Not in the registry, so please add: ${missing.map(([, label]) => label).join(', ')}.` : ''
        }`,
      })
    } catch {
      setMessage({
        tone: 'caution',
        text: 'The registry could not be reached. Check your internet connection and try again, or type the details below.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      <Button
        icon={DownloadIcon}
        text={isLoading ? 'Looking up the paper…' : 'Fill in details'}
        tone="primary"
        disabled={!props.value || props.readOnly || isLoading}
        loading={isLoading}
        onClick={fillIn}
      />
      {message && (
        <Card padding={3} radius={2} border tone={message.tone} role="status">
          <Text size={1}>{message.text}</Text>
        </Card>
      )}
    </Stack>
  )
}
