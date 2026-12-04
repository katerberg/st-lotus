import AwesomeDebouncePromise from 'awesome-debounce-promise';
import {useCallback, useEffect, useMemo, useState} from 'react';
import axios from 'axios';
import {config} from '@/common/config';

const useCardStats = (searchText, includeOldDrafts = false) => {
  const [stats, setStats] = useState({
    drafts: [],
    average: 1.3906,
    averageRound: 1,
    card: 'black lotus',
    lotusScore: 99.6,
    numberAvailable: 69,
    numberTaken: 69,
  });
  const [loadingStats, setLoadingStats] = useState(false);
  const [isOldDraftData, setIsOldDraftData] = useState(false);
  const [cardImage, setCardImage] = useState(
    'https://cards.scryfall.io/normal/front/b/3/b3a69a1c-c80f-4413-a6fd-ae54cabbce28.jpg?1559591595',
  );
  const [suggestions, setSuggestions] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [cardBackFaceImage, setCardBackFaceImage] = useState(null);
  const cardStats = useCallback(
    (text) =>
      axios.get(
        `${config.API_CARD_URL}${encodeURIComponent(text)}${includeOldDrafts ? '' : '?premier'}`,
      ),
    [includeOldDrafts],
  );
  const getCardStats = useMemo(() => AwesomeDebouncePromise(cardStats, 300), [cardStats]);

  useEffect(() => {
    (async () => {
      try {
        setLoadingStats(true);
        const {data: recentData} = await getCardStats(searchText.trim());
        let data = recentData;
        let usedOldDrafts = false;
        if (!data.numberTaken && !includeOldDrafts) {
          // Not picked in recent drafts; fall back to the full history if it has a match
          try {
            const {data: allTimeData} = await axios.get(
              `${config.API_CARD_URL}${encodeURIComponent(searchText.trim())}`,
            );
            if (allTimeData?.numberTaken) {
              data = allTimeData;
              usedOldDrafts = true;
            }
          } catch (e) {
            // Keep the recent result if the full-history lookup fails
          }
        }
        setIsOldDraftData(usedOldDrafts);
        if (!data.numberTaken) {
          setStats(data);
          setSuggestion({knownCard: true, suggestion: data.suggestion});
          setSuggestions(data.suggestions);
        } else {
          setStats(data);
          setSuggestion(null);
          setSuggestions([]);
        }
        axios
          .get(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(searchText)}`)
          .then(({data}) => {
            setCardBackFaceImage(null);
            let image =
              'https://cards.scryfall.io/normal/front/5/8/5865603c-0a5e-45c3-84e3-2dc3b4cf0cf7.jpg?1562915786';
            if (data?.image_uris) {
              image = data?.image_uris?.normal;
            } else if (data?.card_faces) {
              image = data?.card_faces[0]?.image_uris?.normal;
              if (data?.card_faces.length > 1) {
                setCardBackFaceImage(data?.card_faces[1]?.image_uris?.normal);
              }
            }

            setCardImage(image);
            setLoadingStats(false);
          });
      } catch (e) {
        const response = e?.response;
        const status = response?.status;
        if (!response || status >= 500) {
          setSuggestion({
            error: true,
            message: 'The stats server is currently unavailable. Please try again later.',
          });
          setSuggestions([]);
        } else {
          const errorMessage = response?.data?.message;
          if (errorMessage) {
            setSuggestion({knownCard: false, suggestion: errorMessage});
            setSuggestions(response?.data?.suggestions || []);
          } else {
            setSuggestion(null);
            setSuggestions([]);
          }
        }
        setStats(null);
        setIsOldDraftData(false);
        setLoadingStats(false);
      }
    })();
  }, [searchText, getCardStats, includeOldDrafts]);

  return {stats, loadingStats, cardImage, cardBackFaceImage, suggestion, suggestions, isOldDraftData};
};

export default useCardStats;
