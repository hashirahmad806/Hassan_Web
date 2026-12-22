import { AddIcon, DocumentTextIcon, HomeIcon, ImagesIcon, LaunchIcon, PlayIcon, StarIcon } from '@sanity/icons'
import { Box, Button, Card, Container, Flex, Grid, Heading, Stack, Text } from '@sanity/ui'
import type { ComponentType } from 'react'
import { useEffect, useState } from 'react'
import { useClient, type Tool } from 'sanity'
import { IntentLink, useRouter } from 'sanity/router'
import { SITE_URL } from '../siteUrl'

interface Section {
  type: string
  title: string
  description: string
  action: string
  listPath: string
  icon: ComponentType
}

const sections: Section[] = [
  {
    type: 'post',
    title: 'Blog Articles',
    description: 'Shown on the Journal page.',
    action: 'Write an article',
    listPath: '/structure/articles;all',
    icon: DocumentTextIcon,
  },
  {
    type: 'reel',
    title: 'Instagram Reels',
    description: 'Shown on the Gallery page. Paste a link from Instagram.',
    action: 'Add a reel',
    listPath: '/structure/reels',
    icon: PlayIcon,
  },
  {
    type: 'galleryCase',
    title: 'Before & After Cases',
    description: 'Shown on the Gallery page with both photos.',
    action: 'Add a case',
    listPath: '/structure/cases',
    icon: ImagesIcon,
  },
  {
    type: 'testimonial',
    title: 'Patient Reviews',
    description: 'Shown on the Gallery page.',
    action: 'Add a review',
    listPath: '/structure/reviews',
    icon: StarIcon,
  },
]

const steps = [
  { title: '1. Add', text: 'Choose what to add and fill in the form. Your work saves by itself as you type.' },
  { title: '2. Publish', text: 'Press the Publish button at the bottom of the form. Until then, only you can see it.' },
  { title: '3. Check', text: 'Open your website. New content can take up to two minutes to appear.' },
]

interface RecentDocument {
  _id: string
  _type: string
  _updatedAt: string
  title?: string
}

interface HomeData {
  published: { _type: string }[]
  recent: RecentDocument[]
}

const HOME_QUERY = `{
  "published": *[_type in $types && !(_id in path("drafts.**"))]{ _type },
  "recent": *[_type in $types] | order(_updatedAt desc)[0...10]{
    _id, _type, _updatedAt, "title": coalesce(title, caseTitle, patientName)
  }
}`

const publishedId = (id: string) => id.replace(/^drafts\./, '')

function Home() {
  const client = useClient({ apiVersion: '2024-03-01' })
  const router = useRouter()
  const [data, setData] = useState<HomeData | null>(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let isCurrent = true
    client
      .fetch<HomeData>(HOME_QUERY, { types: sections.map((section) => section.type) }, { perspective: 'raw' })
      .then((result) => isCurrent && setData(result))
      .catch(() => isCurrent && setHasError(true))
    return () => {
      isCurrent = false
    }
  }, [client])

  // A published document with unpublished changes exists twice; show it once
  const recent = (data?.recent ?? [])
    .filter((doc, index, all) => all.findIndex((other) => publishedId(other._id) === publishedId(doc._id)) === index)
    .slice(0, 5)

  return (
    <Card height="fill" overflow="auto" padding={[4, 4, 5]} tone="transparent">
      <Container width={3}>
        <Stack space={6}>
          <Flex align="flex-start" justify="space-between" gap={4} wrap="wrap">
            <Stack space={4}>
              <Heading as="h1" size={4}>
                Welcome, Dr. Hassan
              </Heading>
              <Text muted size={2}>
                What would you like to add to your website?
              </Text>
            </Stack>
            <Button
              as="a"
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={LaunchIcon}
              mode="ghost"
              text="Open website"
            />
          </Flex>

          <Grid columns={[1, 1, 2]} gap={4}>
            {sections.map(({ type, title, description, action, listPath, icon: Icon }) => {
              const count = data?.published.filter((doc) => doc._type === type).length
              return (
                <Card key={type} border padding={4} radius={3}>
                  <Flex direction="column" justify="space-between" gap={5} height="fill">
                    <Stack space={4}>
                      <Flex align="center" gap={3}>
                        <Text size={3}>
                          <Icon />
                        </Text>
                        <Heading as="h2" size={1}>
                          {title}
                        </Heading>
                      </Flex>
                      <Text size={1} muted>
                        {description}
                      </Text>
                      {count !== undefined && (
                        <Text size={1} weight="medium">
                          {count === 0 ? 'Nothing published yet' : `${count} published`}
                        </Text>
                      )}
                    </Stack>
                    <Flex gap={2} wrap="wrap">
                      <Button
                        as={IntentLink}
                        // @ts-expect-error -- props of IntentLink, which Button passes through
                        intent="create"
                        params={{ type }}
                        icon={AddIcon}
                        text={action}
                        tone="primary"
                      />
                      <Button
                        mode="bleed"
                        text="See all"
                        aria-label={`See all: ${title}`}
                        onClick={() => router.navigateUrl({ path: listPath })}
                      />
                    </Flex>
                  </Flex>
                </Card>
              )
            })}
          </Grid>

          <Card border padding={4} radius={3}>
            <Stack space={5}>
              <Heading as="h2" size={1}>
                How it works
              </Heading>
              <Grid columns={[1, 1, 3]} gap={5}>
                {steps.map((step) => (
                  <Stack key={step.title} space={3}>
                    <Text weight="semibold">{step.title}</Text>
                    <Text size={1} muted>
                      {step.text}
                    </Text>
                  </Stack>
                ))}
              </Grid>
            </Stack>
          </Card>

          {hasError && (
            <Card border padding={4} radius={3} tone="caution" role="alert">
              <Text size={1}>Your recent work could not be loaded. Refresh the page to try again.</Text>
            </Card>
          )}

          {recent.length > 0 && (
            <Stack space={4}>
              <Heading as="h2" size={1}>
                Recently edited
              </Heading>
              <Card border radius={3} overflow="hidden">
                {recent.map((doc, index) => (
                  <Card
                    key={doc._id}
                    as={IntentLink}
                    // @ts-expect-error -- props of IntentLink, which Card passes through
                    intent="edit"
                    params={{ id: publishedId(doc._id), type: doc._type }}
                    borderTop={index > 0}
                    padding={4}
                  >
                    <Flex align="center" justify="space-between" gap={4}>
                      <Box flex={1}>
                        <Text size={1} weight="medium" textOverflow="ellipsis">
                          {doc.title || 'Untitled'}
                        </Text>
                      </Box>
                      <Text size={1} muted>
                        {doc._id.startsWith('drafts.') ? 'Not published' : 'Published'} ·{' '}
                        {new Date(doc._updatedAt).toLocaleDateString('en-GB')}
                      </Text>
                    </Flex>
                  </Card>
                ))}
              </Card>
            </Stack>
          )}
        </Stack>
      </Container>
    </Card>
  )
}

/** First screen of the Studio: what the doctor can add and how publishing works. */
export const homeTool: Tool = { name: 'home', title: 'Home', icon: HomeIcon, component: Home }
