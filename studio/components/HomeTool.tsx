import {
  AddIcon,
  BookIcon,
  ClockIcon,
  DocumentTextIcon,
  EditIcon,
  HomeIcon,
  ImageIcon,
  ImagesIcon,
  LaunchIcon,
  LinkIcon,
  MobileDeviceIcon,
  PlayIcon,
  StarIcon,
} from '@sanity/icons'
import { Box, Button, Card, Container, Flex, Grid, Heading, Stack, Text } from '@sanity/ui'
import type { ComponentType } from 'react'
import { useEffect, useState } from 'react'
import { useClient, type Tool } from 'sanity'
import { IntentLink, useRouter } from 'sanity/router'
import { addPath, editPath } from '../editWebsite'
import { pages } from '../schemas/pages'
import { SITE_URL } from '../siteUrl'

/** Parts of the website that already exist: clicking opens the website with the right box beside it. */
const changes: { title: string; description: string; path: string; icon: ComponentType }[] = [
  {
    title: 'Homepage photo',
    description: 'The large photo at the top.',
    path: editPath('/', { document: 'homePage', name: 'heroPhoto' }),
    icon: ImageIcon,
  },
  {
    title: 'Homepage text',
    description: 'Heading, introduction, buttons and numbers.',
    path: editPath('/', { document: 'homePage', name: 'heroHeading' }),
    icon: EditIcon,
  },
  {
    title: 'Phone & WhatsApp',
    description: 'Changes on every page at once.',
    path: editPath('/contact', { document: 'clinicContact', name: 'phone' }),
    icon: MobileDeviceIcon,
  },
  {
    title: 'Address & opening hours',
    description: 'Contact page and bottom of every page.',
    path: editPath('/contact', { document: 'clinicContact', name: 'address' }),
    icon: ClockIcon,
  },
]

/** Every page that can be opened in the editor. */
const websitePages = [
  { title: 'Homepage', path: '/' },
  ...pages.map(({ title, path }) => ({ title, path })),
]

/** Pages where the client can add ready-made sections. */
const pagesWithSections = [
  { title: 'Homepage', path: '/', document: 'homePage' },
  ...pages
    .filter(({ schema }) => schema.fields.some((field) => field.name === 'addedSections'))
    .map(({ title, path, name }) => ({ title, path, document: name })),
]

/** Things the client adds one by one. */
const additions: {
  type: string
  title: string
  description: string
  action: string
  /** Page of the website where it is shown. */
  page: string
  listPath: string
  icon: ComponentType
}[] = [
  {
    type: 'post',
    title: 'Blog articles',
    description: 'Shown on the Journal page.',
    action: 'Write an article',
    page: '/journal',
    listPath: '/structure/articles;all',
    icon: DocumentTextIcon,
  },
  {
    type: 'reel',
    title: 'Videos',
    description: 'Shown on the Gallery page. Paste a link from Instagram, YouTube, TikTok or Facebook.',
    action: 'Add a video',
    page: '/gallery',
    listPath: '/structure/reels',
    icon: PlayIcon,
  },
  {
    type: 'galleryCase',
    title: 'Before & after cases',
    description: 'Shown on the Gallery page.',
    action: 'Add a case',
    page: '/gallery',
    listPath: '/structure/cases',
    icon: ImagesIcon,
  },
  {
    type: 'testimonial',
    title: 'Patient reviews',
    description: 'Shown on the Gallery page.',
    action: 'Add a review',
    page: '/gallery',
    listPath: '/structure/reviews',
    icon: StarIcon,
  },
  {
    type: 'scholarlyWork',
    title: 'Publications',
    description: 'Shown on the Research page. Paste the link and the details fill in.',
    action: 'Add a publication',
    page: '/research',
    listPath: '/structure/research;papers',
    icon: BookIcon,
  },
  {
    type: 'researchPost',
    title: 'LinkedIn posts, talks & news',
    description: 'Shown on the Research page, with a link to the original.',
    action: 'Add a link',
    page: '/research',
    listPath: '/structure/research;links',
    icon: LinkIcon,
  },
  {
    type: 'academicHonor',
    title: 'Degrees & awards',
    description: 'Shown on the Research page, with a photo of the certificate.',
    action: 'Add an award',
    page: '/research',
    listPath: '/structure/research;awards',
    icon: StarIcon,
  },
]

const steps = [
  { title: '1. Click', text: 'Click the part of your website you want to change.' },
  { title: '2. Change', text: 'Type the new words or upload a new photo. Only you can see the change so far.' },
  { title: '3. Publish', text: 'Press Publish. Visitors see the change within about two minutes.' },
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
  waiting: RecentDocument[]
}

const FIELDS = `
    _id, _type, _updatedAt, "title": select(
      _type == "homePage" => "Homepage",
      _type == "clinicContact" => "Contact details",
      coalesce(title, caseTitle, patientName)
    )`

const HOME_QUERY = `{
  "waiting": *[_type in $types && _id in path("drafts.**")] | order(_updatedAt desc){${FIELDS}
  },
  "published": *[_type in $types && !(_id in path("drafts.**"))]{ _type },
  "recent": *[_type in $types] | order(_updatedAt desc)[0...10]{${FIELDS}
  }
}`

const TRACKED_TYPES = [...additions.map((addition) => addition.type), 'homePage', 'clinicContact', ...pages.map((page) => page.name)]

const publishedId = (id: string) => id.replace(/^drafts\./, '')

const titleOf = (doc: RecentDocument) =>
  pages.find((page) => page.name === doc._type)?.title ?? (doc.title || 'Untitled')

const shortened = (title: string) => (title.length > 45 ? `${title.slice(0, 44).trimEnd()}…` : title)

function Home() {
  const client = useClient({ apiVersion: '2024-03-01' })
  const router = useRouter()
  const [data, setData] = useState<HomeData | null>(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let isCurrent = true
    client
      .fetch<HomeData>(HOME_QUERY, { types: TRACKED_TYPES }, { perspective: 'raw' })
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
  const waiting = data?.waiting ?? []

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
                What do you want to change?
              </Text>
            </Stack>
            <Button
              as="a"
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={LaunchIcon}
              mode="ghost"
              text="See website as visitors do"
            />
          </Flex>

          {waiting.length > 0 && (
            <Card padding={4} radius={3} tone="caution" border>
              <Stack space={4}>
                <Heading as="h2" size={1}>
                  Not published yet: visitors cannot see {waiting.length === 1 ? 'this change' : 'these changes'}
                </Heading>
                <Text size={1}>Open it and press Publish. If you do not want the change, discard it there.</Text>
                <Flex gap={2} wrap="wrap">
                  {waiting.map((doc) => (
                    <Button
                      key={doc._id}
                      mode="ghost"
                      text={shortened(titleOf(doc))}
                      onClick={() =>
                        router.navigateIntent('edit', { id: publishedId(doc._id), type: doc._type })
                      }
                    />
                  ))}
                </Flex>
              </Stack>
            </Card>
          )}

          <Card padding={[4, 4, 5]} radius={3} tone="primary" border>
            <Flex align="center" justify="space-between" gap={4} wrap="wrap">
              <Stack space={3} flex={1} style={{ minWidth: '16rem' }}>
                <Heading as="h2" size={2}>
                  Edit my website
                </Heading>
                <Text size={2}>See your real website and click anything with a blue outline to change it.</Text>
              </Stack>
              <Button
                fontSize={2}
                padding={4}
                icon={EditIcon}
                text="Open the editor"
                tone="primary"
                onClick={() => router.navigateUrl({ path: editPath('/') })}
              />
            </Flex>
            <Flex gap={2} wrap="wrap" marginTop={4}>
              {websitePages.map(({ title, path }) => (
                <Button
                  key={path}
                  mode="ghost"
                  text={title}
                  onClick={() => router.navigateUrl({ path: editPath(path) })}
                />
              ))}
            </Flex>
          </Card>

          <Stack space={4}>
            <Heading as="h2" size={1}>
              Or go straight to
            </Heading>
            <Grid columns={[1, 2, 2, 4]} gap={3}>
              {changes.map(({ title, description, path, icon: Icon }) => (
                <Card
                  key={title}
                  as="button"
                  border
                  padding={4}
                  radius={3}
                  style={{ cursor: 'pointer', textAlign: 'left' }}
                  onClick={() => router.navigateUrl({ path })}
                >
                  <Stack space={4}>
                    <Text size={3}>
                      <Icon />
                    </Text>
                    <Text weight="semibold">{title}</Text>
                    <Text size={1} muted>
                      {description}
                    </Text>
                  </Stack>
                </Card>
              ))}
            </Grid>
          </Stack>

          <Heading as="h2" size={1}>
            Add something new
          </Heading>
          <Card border padding={4} radius={3}>
            <Stack space={4}>
              <Flex align="center" gap={3}>
                <Text size={3}>
                  <AddIcon />
                </Text>
                <Heading as="h3" size={1}>
                  A new section on a page
                </Heading>
              </Flex>
              <Text size={1} muted>
                Text with a photo, a row of photos, questions and answers, cards, a video or an announcement. Choose
                the page:
              </Text>
              <Flex gap={2} wrap="wrap">
                {pagesWithSections.map(({ title, path, document }) => (
                  <Button
                    key={path}
                    tone="primary"
                    mode="ghost"
                    text={title}
                    aria-label={`Add a section to: ${title}`}
                    onClick={() =>
                      router.navigateUrl({ path: editPath(path, { document, name: 'addedSections' }) })
                    }
                  />
                ))}
              </Flex>
            </Stack>
          </Card>
          <Grid columns={[1, 1, 2]} gap={4}>
            {additions.map(({ type, title, description, action, page, listPath, icon: Icon }) => {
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
                        icon={AddIcon}
                        text={action}
                        tone="primary"
                        onClick={() => router.navigateUrl({ path: addPath(page, type) })}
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
                          {titleOf(doc)}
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

/** First screen of the Studio: what the client can change or add, and how publishing works. */
export const homeTool: Tool = { name: 'home', title: 'Home', icon: HomeIcon, component: Home }
