import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const USERS = [
  {
    email: 'steve@gmail.com',
    password: 'pass123',
    name: 'Steve',
    phone_number: '+1-555-0101',
  },
  {
    email: 'maria@gmail.com',
    password: 'pass123',
    name: 'Maria',
    phone_number: '+1-555-0102',
  },
]

const LISTINGS_PER_USER = 5
const PHOTOS_PER_LISTING = 3
const BUCKET = 'listing-photos'

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return
  }

  const content = readFileSync(filePath, 'utf8')

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()

    if (!line || line.startsWith('#')) {
      continue
    }

    const separatorIndex = line.indexOf('=')

    if (separatorIndex <= 0) {
      continue
    }

    const key = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()

    if (!process.env[key]) {
      process.env[key] = value
    }
  }
}

function loadEnv() {
  loadEnvFile(resolve(process.cwd(), '.env.local'))
  loadEnvFile(resolve(process.cwd(), '.env'))

  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local/.env')
  }

  return { url, key }
}

function createSupabaseClient(url, key) {
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}

async function ensureSignedIn(url, key, userInput) {
  const client = createSupabaseClient(url, key)

  const signInResult = await client.auth.signInWithPassword({
    email: userInput.email,
    password: userInput.password,
  })

  if (!signInResult.error && signInResult.data.session && signInResult.data.user) {
    return { client, session: signInResult.data.session, user: signInResult.data.user }
  }

  const signUpResult = await client.auth.signUp({
    email: userInput.email,
    password: userInput.password,
  })

  if (
    signUpResult.error &&
    !signUpResult.error.message.toLowerCase().includes('already')
  ) {
    throw signUpResult.error
  }

  const secondSignInResult = await client.auth.signInWithPassword({
    email: userInput.email,
    password: userInput.password,
  })

  if (secondSignInResult.error || !secondSignInResult.data.session || !secondSignInResult.data.user) {
    throw new Error(
      `Could not sign in ${userInput.email}. If email confirmation is enabled, confirm the user first in Supabase Auth.`,
    )
  }

  return {
    client,
    session: secondSignInResult.data.session,
    user: secondSignInResult.data.user,
  }
}

function getListingTitle(name, index) {
  return `${name} Sample Listing ${index}`
}

function getListingDescription(name, index) {
  return `Sample description for ${name}'s listing #${index}.`
}

function getListingLocation(index) {
  const locations = ['Sofia', 'Plovdiv', 'Varna', 'Burgas', 'Ruse']
  return locations[(index - 1) % locations.length]
}

function getListingPrice(index) {
  return 85000 + index * 15000
}

async function uploadPhoto(client, userId, listingId, photoIndex, seed) {
  const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/800`
  const response = await fetch(imageUrl)

  if (!response.ok) {
    throw new Error(`Failed to fetch image from ${imageUrl}`)
  }

  const imageArrayBuffer = await response.arrayBuffer()
  const filePath = `${userId}/${listingId}/${photoIndex}.jpg`

  const uploadResult = await client.storage
    .from(BUCKET)
    .upload(filePath, imageArrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    })

  if (uploadResult.error) {
    const sessionResult = await client.auth.getSession()
    const debugPayload = {
      stage: 'storage_upload',
      filePath,
      userId,
      listingId,
      hasSession: Boolean(sessionResult.data.session),
      sessionUserId: sessionResult.data.session?.user?.id ?? null,
      error: uploadResult.error,
    }

    throw new Error(JSON.stringify(debugPayload))
  }

  const insertPhotoResult = await client
    .from('listing_photos')
    .insert({ listing_id: listingId, photo_path: filePath })

  if (insertPhotoResult.error) {
    throw new Error(
      JSON.stringify({
        stage: 'listing_photos_insert',
        filePath,
        userId,
        listingId,
        error: insertPhotoResult.error,
      }),
    )
  }
}

async function cleanupUserFiles(client, userId) {
  const topLevelResult = await client.storage.from(BUCKET).list(userId, {
    limit: 1000,
  })

  if (topLevelResult.error) {
    throw topLevelResult.error
  }

  const filesToRemove = []

  for (const entry of topLevelResult.data) {
    if (!entry.id) {
      const nestedPath = `${userId}/${entry.name}`
      const nestedResult = await client.storage.from(BUCKET).list(nestedPath, {
        limit: 1000,
      })

      if (nestedResult.error) {
        throw nestedResult.error
      }

      for (const nestedEntry of nestedResult.data) {
        if (nestedEntry.id) {
          filesToRemove.push(`${nestedPath}/${nestedEntry.name}`)
        }
      }
    }
  }

  if (filesToRemove.length > 0) {
    const removeResult = await client.storage.from(BUCKET).remove(filesToRemove)

    if (removeResult.error) {
      throw removeResult.error
    }
  }
}

async function cleanupUserSeedData(client, userId) {
  const listingsResult = await client
    .from('listings')
    .select('id')
    .eq('owner_id', userId)

  if (listingsResult.error) {
    throw listingsResult.error
  }

  const listingIds = listingsResult.data.map((row) => row.id)

  if (listingIds.length > 0) {
    const deletePhotosResult = await client
      .from('listing_photos')
      .delete()
      .in('listing_id', listingIds)

    if (deletePhotosResult.error) {
      throw deletePhotosResult.error
    }

    const deleteListingsResult = await client
      .from('listings')
      .delete()
      .in('id', listingIds)

    if (deleteListingsResult.error) {
      throw deleteListingsResult.error
    }
  }

  await cleanupUserFiles(client, userId)
}

async function seedUserData(url, key, userInput) {
  const { client, session, user } = await ensureSignedIn(url, key, userInput)

  await client.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  })

  const profileResult = await client.from('user_profiles').upsert(
    {
      id: user.id,
      name: userInput.name,
      email: userInput.email,
      phone_number: userInput.phone_number,
    },
    { onConflict: 'id' },
  )

  if (profileResult.error) {
    throw profileResult.error
  }

  await cleanupUserSeedData(client, user.id)

  let createdListings = 0
  let uploadedPhotos = 0

  for (let i = 1; i <= LISTINGS_PER_USER; i += 1) {
    const listingResult = await client
      .from('listings')
      .insert({
        owner_id: user.id,
        title: getListingTitle(userInput.name, i),
        description: getListingDescription(userInput.name, i),
        price: getListingPrice(i),
        location: getListingLocation(i),
      })
      .select('id')
      .single()

    if (listingResult.error) {
      throw listingResult.error
    }

    createdListings += 1

    for (let p = 1; p <= PHOTOS_PER_LISTING; p += 1) {
      await uploadPhoto(
        client,
        user.id,
        listingResult.data.id,
        p,
        `${userInput.email}-${i}-${p}`,
      )
      uploadedPhotos += 1
    }
  }

  await client.auth.signOut()

  return {
    email: userInput.email,
    createdListings,
    uploadedPhotos,
  }
}

async function main() {
  const { url, key } = loadEnv()

  const results = []

  for (const user of USERS) {
    const result = await seedUserData(url, key, user)
    results.push(result)
  }

  console.log('Seed completed successfully.')

  for (const result of results) {
    console.log(
      `${result.email}: created ${result.createdListings} listings and uploaded ${result.uploadedPhotos} photos`,
    )
  }
}

main().catch((error) => {
  console.error('Seeding failed:', error?.message || error)
  process.exitCode = 1
})
