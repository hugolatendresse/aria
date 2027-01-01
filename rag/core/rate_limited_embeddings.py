import time
from langchain_google_genai import GoogleGenerativeAIEmbeddings

DEFAULT_DELAY_SECONDS = 1.0
MAX_RETRIES = 8
INITIAL_BACKOFF_SECONDS = 2.0


class RateLimitedEmbeddings(GoogleGenerativeAIEmbeddings):
    _delay: float = DEFAULT_DELAY_SECONDS

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        retries = 0
        backoff = INITIAL_BACKOFF_SECONDS

        while True:
            try:
                if retries == 0:
                    time.sleep(self._delay)

                result = super().embed_documents(texts)
                return result

            except Exception as e:
                error_str = str(e).lower()
                is_rate_limit = "429" in error_str or "rate" in error_str or "resource_exhausted" in error_str

                if is_rate_limit and retries < MAX_RETRIES:
                    retries += 1
                    print(f"  Rate limited, retrying in {backoff:.1f}s (attempt {retries}/{MAX_RETRIES})...")
                    time.sleep(backoff)
                    backoff *= 2
                else:
                    raise
