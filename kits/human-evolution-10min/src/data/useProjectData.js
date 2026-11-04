// Loads public/data/*.json at render time (delayRender). render scripts copy the active
// dataset into public/data before bundling, so the composition itself holds no content.
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const cache = new Map();

const fetchJson = async (relativePath, fallback) => {
  try {
    const response = await fetch(staticFile(relativePath));
    if (!response.ok) return fallback;
    return await response.json();
  } catch (error) {
    return fallback;
  }
};

const checkStaticFile = async (relativePath) => {
  try {
    const response = await fetch(staticFile(relativePath));
    return response.ok;
  } catch (error) {
    return false;
  }
};

export const loadProjectData = (dataDir = 'data') => {
  if (cache.has(dataDir)) return cache.get(dataDir);
  const promise = (async () => {
    const [script, timeline, captions, assets, hasMapBase] = await Promise.all([
      fetchJson(`${dataDir}/script.json`, null),
      fetchJson(`${dataDir}/timeline.json`, null),
      fetchJson(`${dataDir}/captions.json`, {lines: [], words: []}),
      fetchJson(`${dataDir}/assets.json`, {shots: []}),
      checkStaticFile('images/map-base.jpg'),
    ]);
    return {script, timeline, captions, assets, hasMapBase};
  })();
  cache.set(dataDir, promise);
  return promise;
};

export const useProjectData = (dataDir = 'data') => {
  const [state, setState] = useState({data: cache.has(dataDir) ? null : null, error: null});
  const [handle] = useState(() => delayRender(`Loading ${dataDir}/*.json`));

  useEffect(() => {
    let cancelled = false;
    loadProjectData(dataDir)
      .then((data) => {
        if (cancelled) return;
        setState({data, error: null});
        continueRender(handle);
      })
      .catch((error) => {
        if (cancelled) return;
        setState({data: null, error});
        continueRender(handle);
      });
    return () => {
      cancelled = true;
    };
  }, [dataDir, handle]);

  return state;
};
