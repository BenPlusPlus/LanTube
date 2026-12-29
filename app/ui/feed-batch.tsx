import { Frame } from 'remix/component'
import type { Handle } from 'remix/component'

import type { ChannelSort } from '../data/library.ts'
import { VIDEO_FEED_PAGE } from '../data/video-feed.ts'
import { routes } from '../routes.ts'

/**
 * The rest of a feed: a link to a longer page, swapped for the next videos as it nears the screen.
 * Each batch ends with its own, until there are no more. Without JavaScript, or if a batch
 * won't load, it stays a plain link.
 */
export function FeedMore(handle: Handle<{ nextHref: string; moreHref: string; label: string; list?: boolean }>) {
  return () => {
    let { nextHref, moreHref, label, list } = handle.props
    let link = (
      <a class="btn btn-secondary feed-more" href={moreHref}>
        {label}
      </a>
    )
    return <Frame src={nextHref} loading="lazy" fallback={list ? <li class="feed-more-item">{link}</li> : link} />
  }
}

export function homeEarlierHrefs(shown: number) {
  return {
    nextHref: `${routes.homeEarlier.href()}?from=${shown}`,
    moreHref: `${routes.home.href()}?earlier=${shown + VIDEO_FEED_PAGE}`,
  }
}

export function channelFeedHrefs(channelId: string, sort: ChannelSort, shown: number) {
  let next = new URLSearchParams({ from: String(shown) })
  let more = new URLSearchParams({ n: String(shown + VIDEO_FEED_PAGE) })
  if (sort !== 'latest') {
    next.set('sort', sort)
    more.set('sort', sort)
  }
  return {
    nextHref: `${routes.channelVideos.href({ channelId })}?${next}`,
    moreHref: `${routes.channel.href({ channelId })}?${more}`,
  }
}

export function playlistFeedHrefs(playlistId: string, shown: number) {
  return {
    nextHref: `${routes.playlistVideos.href({ playlistId })}?from=${shown}`,
    moreHref: `${routes.playlist.href({ playlistId })}?n=${shown + VIDEO_FEED_PAGE}`,
  }
}
