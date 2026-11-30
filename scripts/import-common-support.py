"""Import the immutable reviewed aggregate; never accept private daily or security data."""
import argparse
import hashlib
import json
from pathlib import Path

SOURCE_REVISION = 'e29d6e79c2267ec2d572ed4641422a883c25f711'
SOURCE_SHA = 'dd70de565516cff373514f5cb8d17ebbf0cdc070352716f3c685a2f4796a9290'
KEYS = {'period', 'common_date_count', 'cells', 'support', 'semantics', 'source_code_revision', 'aggregate_content_sha256'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    raw = args.source.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SOURCE_SHA:
        raise ValueError('reviewed provider edition does not match')
    data = json.loads(raw)
    if set(data) != KEYS or len(data['cells']) != 18 or len(data['support']) != 9:
        raise ValueError('unexpected aggregate allowlist')
    if data['common_date_count'] != 1170:
        raise ValueError('unexpected common-date denominator')
    if args.source.read_bytes() != raw:
        raise ValueError('provider source changed during import')
    args.output.write_bytes(raw)


if __name__ == '__main__':
    main()
