import _ from 'lodash';
import memoize from 'nano-memoize';
import logger from '../logger.js';

function pathMatcher(routes, path) {
  const matches = Object.keys(routes).filter((route) => {
    const routeArr = route.split('/');
    const pathArr = path.split('/');

    if (routeArr.length !== pathArr.length) return false;

    return routeArr.every(
      (seg, idx) =>
        seg === pathArr[idx] || (seg.startsWith(':') && pathArr[idx]),
    );
  });

  if (matches.length === 0) {
    return undefined;
  }
  if (matches.length === 1) {
    return matches[0];
  }

  const matchesWithScores = matches.map((route) => {
    const routeArr = route.split('/');
    const pathArr = path.split('/');
    const score = routeArr.reduce(
      (sum, seg, idx) => sum + (seg === pathArr[idx] ? 1 : 0),
      0,
    );
    return { route, score };
  });
  const winner = _.maxBy(matchesWithScores, (score) => score.score);

  logger.warn('ambiguous-routes', { matchesWithScores, winner });

  return winner.route;
}

function getMethodSchemaInternal(schemas, path, method) {
  const routePath = pathMatcher(schemas, path);
  const route = schemas[routePath];

  if (route && route[method]) {
    return route[method];
  }
  return undefined;
}

export default memoize(getMethodSchemaInternal, { maxAge: -1 });
