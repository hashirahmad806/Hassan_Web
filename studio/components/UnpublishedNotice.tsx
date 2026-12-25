import { Card, Stack, Text } from '@sanity/ui'
import { getPublishedId, type InputProps, useEditState, useFormValue } from 'sanity'

function Notice({ id, type }: { id: string; type: string }) {
  const { draft, published } = useEditState(getPublishedId(id), type)
  if (!draft) return null
  return (
    <Card border padding={4} radius={2} tone="caution" role="status">
      <Stack space={3}>
        <Text size={1} weight="semibold">
          Not published yet
        </Text>
        <Text size={1}>
          {published
            ? 'Visitors still see the old version. Press Publish to show your change.'
            : 'Visitors cannot see this yet. Press Publish when it is ready.'}
        </Text>
      </Stack>
    </Card>
  )
}

function FormNotice() {
  const id = useFormValue(['_id'])
  const type = useFormValue(['_type'])
  return typeof id === 'string' && typeof type === 'string' ? <Notice id={id} type={type} /> : null
}

/** Above every form: a change that was saved but not published is easy to mistake for a finished one. */
export function UnpublishedNotice(props: InputProps) {
  // Sanity uses this for every box; only the whole form gets the notice
  if (props.path.length > 0) return props.renderDefault(props)
  return (
    <Stack space={5}>
      <FormNotice />
      {props.renderDefault(props)}
    </Stack>
  )
}
