import { useMemo } from 'react'
import { SectionList, StyleSheet, View } from 'react-native'
import type { AudioBible, BibleVersion } from '@litabible/core'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, spacing } from '../../theme/tokens'
import { useT } from '../../i18n/I18nProvider'
import { AppText, ListRow } from '../primitives'

type Item = { id: string; title: string; subtitle?: string; ntOnly: boolean; language: string }

export interface VersionListProps {
  items: readonly (BibleVersion | AudioBible)[]
  selectedId?: string
  onSelect: (id: string) => void
  languageNames?: Readonly<Record<string, string>>
  languageOrder?: readonly string[]
  /** Show the user's UI language first. */
  preferredLanguage?: string
}

/** Versions (or audio recordings) grouped by language — website "Version" picker. */
export function VersionList({
  items,
  selectedId,
  onSelect,
  languageNames = {},
  languageOrder = [],
  preferredLanguage,
}: VersionListProps) {
  const { colors } = useTheme()
  const { t } = useT()

  const sections = useMemo(() => {
    const groups = new Map<string, Item[]>()
    for (const it of items) {
      const item: Item =
        'narrator' in it
          ? { id: it.id, title: it.name, subtitle: it.narrator, ntOnly: it.ntOnly, language: it.language }
          : { id: it.id, title: it.name, subtitle: it.id, ntOnly: it.ntOnly, language: it.language }
      const list = groups.get(item.language) ?? []
      list.push(item)
      groups.set(item.language, list)
    }
    const order = [...languageOrder, ...[...groups.keys()].filter((l) => !languageOrder.includes(l))]
    if (preferredLanguage && groups.has(preferredLanguage)) {
      order.splice(order.indexOf(preferredLanguage), 1)
      order.unshift(preferredLanguage)
    }
    return order
      .filter((lang) => groups.has(lang))
      .map((lang) => ({ key: lang, title: languageNames[lang] ?? lang.toUpperCase(), data: groups.get(lang)! }))
  }, [items, languageNames, languageOrder, preferredLanguage])

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled
      renderSectionHeader={({ section }) => (
        <View style={[styles.sectionHeader, { backgroundColor: colors.surfaceMuted }]}>
          <AppText variant="label" muted>
            {section.title}
          </AppText>
          <AppText variant="caption" muted>
            {t('reader.versions_count', { n: section.data.length })}
          </AppText>
        </View>
      )}
      renderItem={({ item }) => (
        <ListRow
          title={item.title}
          subtitle={item.subtitle}
          selected={item.id === selectedId}
          onPress={() => onSelect(item.id)}
          right={
            item.ntOnly ? (
              <View style={[styles.badge, { borderColor: colors.brand }]}>
                <AppText variant="label" color={colors.brand}>
                  {t('bible.nt')}
                </AppText>
              </View>
            ) : undefined
          }
        />
      )}
    />
  )
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  badge: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
})
