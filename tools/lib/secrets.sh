#!/usr/bin/env bash
# secrets.sh — cửa DUY NHẤT đọc khoá của workspace (bash, source được).
#
#   source tools/lib/secrets.sh
#   sokinl_load_secrets            # đọc ${SOKINL_SECRETS_FILE:-~/.config/sokinl/secrets.env}
#   sokinl_load_secrets /path/file
#
# Cùng luật parse với tools/lib/secrets.mjs: BOM, CRLF, comment, `export`, ngoặc
# bao ngoài, khoá trơn `sk-ant-` → ANTHROPIC_API_KEY.
#
# Luật cứng:
#   - KHÔNG dùng eval, KHÔNG source file khoá, KHÔNG in giá trị (kể cả tiền tố).
#   - Tắt xtrace bên trong hàm và khôi phục trạng thái cũ khi ra, nên người gọi
#     đang `set -x` cũng không thấy giá trị.

# Trả 1 nếu tên biến không hợp lệ.
_sokinl_secrets_valid_name() {
  case "$1" in
    ''|*[!A-Za-z0-9_]*) return 1 ;;
    [0-9]*) return 1 ;;
    *) return 0 ;;
  esac
}

_sokinl_secrets_trim() {
  # $1 = chuỗi, in ra chuỗi đã cắt khoảng trắng/tab hai đầu
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  s="${s%"${s##*[![:space:]]}"}"
  printf '%s' "$s"
}

sokinl_load_secrets() {
  local __file="${1:-${SOKINL_SECRETS_FILE:-$HOME/.config/sokinl/secrets.env}}"
  local __had_x=0 __rc=0
  case "$-" in *x*) __had_x=1 ;; esac
  set +x

  if [ ! -f "$__file" ] || [ ! -r "$__file" ]; then
    printf 'sokinl_load_secrets: thiếu file khoá: %s\n' "$__file" >&2
    [ "$__had_x" = 1 ] && set -x
    return 1
  fi

  local __line='' __no=0 __name='' __value='' __trimmed=''
  local __first=1
  while IFS= read -r __line || [ -n "$__line" ]; do
    __no=$((__no + 1))
    if [ "$__first" = 1 ]; then
      __first=0
      # Bỏ BOM UTF-8 ở đầu file
      __line="${__line#$'\xef\xbb\xbf'}"
    fi
    __line="${__line%$'\r'}"
    __trimmed="$(_sokinl_secrets_trim "$__line")"

    [ -z "$__trimmed" ] && continue
    case "$__trimmed" in '#'*) continue ;; esac

    case "$__trimmed" in
      *=*)
        __name="$(_sokinl_secrets_trim "${__trimmed%%=*}")"
        __value="$(_sokinl_secrets_trim "${__trimmed#*=}")"
        # `export TÊN=...`
        case "$__name" in
          'export '*) __name="$(_sokinl_secrets_trim "${__name#export }")" ;;
        esac
        # Bỏ một cặp ngoặc bao ngoài
        case "$__value" in
          \"*\") [ ${#__value} -ge 2 ] && __value="${__value:1:${#__value}-2}" ;;
          \'*\') [ ${#__value} -ge 2 ] && __value="${__value:1:${#__value}-2}" ;;
        esac
        if _sokinl_secrets_valid_name "$__name"; then
          export "${__name}=${__value}"
        else
          printf 'sokinl_load_secrets: dòng %d: không hợp lệ\n' "$__no" >&2
        fi
        ;;
      sk-ant-*)
        # Khoá trơn kiểu cũ: cả dòng là ANTHROPIC_API_KEY
        export "ANTHROPIC_API_KEY=${__trimmed}"
        ;;
      *)
        printf 'sokinl_load_secrets: dòng %d: không hợp lệ\n' "$__no" >&2
        ;;
    esac
  done < "$__file"

  [ "$__had_x" = 1 ] && set -x
  return "$__rc"
}
