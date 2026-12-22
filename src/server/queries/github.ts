const GITHUB_USER = 'Crawford-Young'
const BASE_URL = 'https://api.github.com'

export type GitHubProfileResult =
  | { readonly unavailable: false; readonly repos: number; readonly followers: number }
  | { readonly unavailable: true }

export type GitHubStarsResult =
  { readonly unavailable: false; readonly stars: number } | { readonly unavailable: true }

function authHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN
  return token
    ? { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
    : { Accept: 'application/vnd.github+json' }
}

export async function getGitHubProfile(): Promise<GitHubProfileResult> {
  try {
    const res = await fetch(`${BASE_URL}/users/${GITHUB_USER}`, {
      headers: authHeaders(),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return { unavailable: true }
    const data = (await res.json()) as { public_repos: number; followers: number }
    return { unavailable: false, repos: data.public_repos, followers: data.followers }
  } catch {
    return { unavailable: true }
  }
}

export async function getGitHubStars(): Promise<GitHubStarsResult> {
  try {
    const res = await fetch(`${BASE_URL}/users/${GITHUB_USER}/repos?per_page=100`, {
      headers: authHeaders(),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return { unavailable: true }
    const repos = (await res.json()) as unknown
    if (!Array.isArray(repos)) return { unavailable: true }
    return {
      unavailable: false,
      stars: (repos as { stargazers_count: number }[]).reduce(
        (sum, r) => sum + r.stargazers_count,
        0
      ),
    }
  } catch {
    return { unavailable: true }
  }
}
