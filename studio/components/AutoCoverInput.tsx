import { Card, Flex, Spinner, Stack, Text } from '@sanity/ui'
import { useEffect, useState } from 'react'
import { type ObjectInputProps, set, useClient, useFormValue } from 'sanity'
import { bestFrame } from '../lib/bestFrame'
import { SITE_URL } from '../siteUrl'

interface AutoCover {
  asset?: { _ref: string }
  madeFrom?: string
}

/** Shows the cover that is used when the client adds none, and makes it for an uploaded video. */
export function AutoCoverInput({ value, onChange, path, readOnly }: ObjectInputProps) {
  const client = useClient({ apiVersion: '2024-03-01' })
  const parent = useFormValue(path.slice(0, -1)) as
    | { link?: string; video?: { asset?: { _ref?: string } } }
    | undefined
  const cover = value as AutoCover | undefined
  const file = parent?.video?.asset?._ref
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle')
  const [failedLink, setFailedLink] = useState<string>()
  const isMissing = Boolean(file) && cover?.madeFrom !== file

  useEffect(() => {
    const [, id, type] = file?.match(/^file-(\w+)-(\w+)$/) ?? []
    if (!isMissing || readOnly || !id) return
    let isCurrent = true
    setState('working')
    const { projectId, dataset } = client.config()
    bestFrame(`https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${type}`)
      .then((picture) =>
        isCurrent ? client.assets.upload('image', picture, { filename: 'video-cover.jpg' }) : undefined,
      )
      .then((asset) => {
        if (!isCurrent || !asset) return
        onChange(
          set({ _type: 'image', asset: { _type: 'reference', _ref: asset._id }, madeFrom: file }),
        )
        setState('idle')
      })
      .catch(() => isCurrent && setState('failed'))
    return () => {
      isCurrent = false
    }
    // Only a different video needs a new cover
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, isMissing, readOnly])

  const [, id, size, type] = cover?.asset?._ref.match(/^image-(\w+)-(\d+x\d+)-(\w+)$/) ?? []
  const { projectId, dataset } = client.config()
  const youtube = parent?.link?.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/)?.[1]
  const picture = file
    ? !isMissing && id
      ? `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${size}.${type}?h=360`
      : undefined
    : youtube
      ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`
      : parent?.link && `${SITE_URL}/api/video-cover?link=${encodeURIComponent(parent.link)}`

  if (state === 'working')
    return (
      <Card border padding={3} radius={2}>
        <Flex align="center" gap={3}>
          <Spinner muted />
          <Text size={1}>Looking for the best moment in your video…</Text>
        </Flex>
      </Card>
    )
  if (picture && failedLink !== picture)
    return (
      <Stack space={3}>
        <img
          src={picture}
          alt="Cover chosen for this video"
          onError={() => setFailedLink(picture)}
          style={{ maxHeight: 180, maxWidth: '100%', borderRadius: 4, justifySelf: 'start' }}
        />
      </Stack>
    )
  return (
    <Card border padding={3} radius={2}>
      <Text size={1} muted>
        No picture was found, so visitors see the title on a dark background. You can add your own cover photo
        above.
      </Text>
    </Card>
  )
}
