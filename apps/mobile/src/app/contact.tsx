import { useState } from 'react'
import { KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { ContactInputSchema, LITABIBLE_LINKS, type ContactInput } from '@litabible/core'
import { useSendContact } from '@litabible/hooks'
import { AppText, Button, Card, Chip, fonts, radius, spacing, useT, useTheme, contactInfo } from '@litabible/ui'

const SUBJECT_KEYS = ['general', 'subscription', 'rights', 'bible', 'calendar', 'bug', 'other'] as const
type Field = keyof ContactInput

/** Website "Contact" page — posts to /api/contact with the server's own validation rules. */
export default function ContactScreen() {
  const { t } = useT()
  const { colors } = useTheme()
  const send = useSendContact()
  const [form, setForm] = useState<ContactInput>({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})

  const update = (field: Field) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const submit = () => {
    const parsed = ContactInputSchema.safeParse(form)
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field
        next[field] ??= {
          name: t('contact.name_required_desc'),
          email: t('contact.invalid_email_desc'),
          subject: t('contact.subject_required_desc'),
          message: t('contact.message_short_desc'),
        }[field]
      }
      setErrors(next)
      return
    }
    send.mutate(parsed.data, {
      onSuccess: () => setForm({ name: '', email: '', subject: '', message: '' }),
    })
  }

  const inputStyle = [styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText muted>{t('contact.intro')}</AppText>

        {send.isSuccess ? (
          <Card style={{ borderColor: colors.success }}>
            <AppText variant="subheading" color={colors.success}>
              {t('contact.success_title')}
            </AppText>
            <AppText>{t('contact.success_desc')}</AppText>
          </Card>
        ) : null}
        {send.isError ? (
          <Card style={{ borderColor: colors.danger }}>
            <AppText variant="subheading" color={colors.danger}>
              {t('contact.error_title')}
            </AppText>
            <AppText>{t('contact.error_desc')}</AppText>
          </Card>
        ) : null}

        <Labeled label={t('contact.name')} error={errors.name}>
          <TextInput
            style={inputStyle}
            value={form.name}
            onChangeText={update('name')}
            placeholder={t('contact.name_ph')}
            placeholderTextColor={colors.textMuted}
            autoComplete="name"
            textContentType="name"
          />
        </Labeled>
        <Labeled label={t('contact.email')} error={errors.email}>
          <TextInput
            style={inputStyle}
            value={form.email}
            onChangeText={update('email')}
            placeholder={t('contact.email_ph')}
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />
        </Labeled>
        <Labeled label={t('contact.subject')} error={errors.subject}>
          <View style={styles.chips}>
            {SUBJECT_KEYS.map((key) => {
              const label = t(`contact.subjects.${key}`)
              return <Chip key={key} label={label} selected={form.subject === label} onPress={() => update('subject')(label)} />
            })}
          </View>
        </Labeled>
        <Labeled label={t('contact.message')} error={errors.message}>
          <TextInput
            style={[inputStyle, styles.message]}
            value={form.message}
            onChangeText={update('message')}
            placeholder={t('contact.message_ph')}
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
          />
        </Labeled>

        <Button
          label={send.isPending ? t('contact.send_loading') : t('contact.send')}
          icon="send"
          loading={send.isPending}
          onPress={submit}
        />

        <Card>
          <AppText variant="subheading">{t('contact.info_title')}</AppText>
          <AppText muted>{contactInfo.location}</AppText>
          {contactInfo.phones.map((p) => (
            <AppText key={p} color={colors.brand} onPress={() => void Linking.openURL(`tel:${p.replace(/\s/g, '')}`)} accessibilityRole="link">
              {p}
            </AppText>
          ))}
          <AppText color={colors.brand} onPress={() => void Linking.openURL(LITABIBLE_LINKS.email)} accessibilityRole="link">
            {contactInfo.email}
          </AppText>
          <AppText variant="caption" muted>
            {t(contactInfo.taglineKey)}
          </AppText>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function Labeled({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  const { colors } = useTheme()
  return (
    <View style={styles.field}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      {children}
      {error ? (
        <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  field: { gap: spacing.xs },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, fontFamily: fonts.regular, fontSize: 16 },
  message: { minHeight: 140, paddingTop: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
})
