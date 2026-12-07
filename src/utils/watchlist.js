import { getSupabase } from '../supabaseClient';

/**
 * Add (or adopt) a movie as watchlist (`to-watch`) for the signed-in user.
 * Never demotes an already-watched log.
 *
 * @returns {'added' | 'already-watchlist' | 'already-watched'}
 */
export async function addMovieToWatchlist({ userId, movie }) {
  if (!userId) {
    throw new Error('Sign in to use Watchlist.');
  }

  const tmdbId = movie?.tmdb_id || movie?.id;
  const title = movie?.title || movie?.Title;
  if (!tmdbId || !title) {
    throw new Error('Movie is missing title or TMDB id.');
  }

  let posterPath = movie?.poster_path || null;
  if (!posterPath && typeof movie?.Poster === 'string') {
    posterPath = movie.Poster.replace('https://image.tmdb.org/t/p/w500', '');
  }

  const supabase = getSupabase();
  const { data: existingRows, error: lookupError } = await supabase
    .from('movie_logs')
    .select('id, watch_status')
    .eq('user_id', userId)
    .eq('tmdb_id', tmdbId)
    .limit(1);

  if (lookupError) throw lookupError;

  const existing = existingRows?.[0];
  if (existing?.watch_status === 'to-watch') {
    return 'already-watchlist';
  }
  if (existing?.watch_status === 'watched') {
    return 'already-watched';
  }

  if (existing) {
    const { error: updateError } = await supabase
      .from('movie_logs')
      .update({ watch_status: 'to-watch' })
      .eq('id', existing.id);
    if (updateError) throw updateError;
    return 'added';
  }

  const { error: insertError } = await supabase.from('movie_logs').insert({
    user_id: userId,
    tmdb_id: tmdbId,
    title,
    poster_path: posterPath,
    watch_status: 'to-watch',
  });
  if (insertError) throw insertError;
  return 'added';
}
