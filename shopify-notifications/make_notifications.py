"""Order e-mails for the password-protected test shop: Shopify default wording, neutral branding (shop.name only).
Usage: python -I shopify-notifications/make_notifications.py"""
import datetime
import os

from liquid import Environment

HERE = os.path.dirname(os.path.abspath(__file__))

# Colours taken from the theme settings (bordeaux / cream)
TEXT = '#000000'            # --colorTextBody
META = 'rgba(0, 0, 0, 0.6)'
BUTTON_BG = '#410016'       # --colorBtnPrimary
BUTTON_TEXT = '#ffffff'     # --colorBtnPrimaryText
BG = '#ffffff'              # --colorBody
FOOTER_BG = '#f7f3ed'       # --colorFooter
FOOTER_TEXT = '#000000'     # --colorFooterText
LINE = '#e8e8e1'            # --colorBorder
LOGO_FONT = "Helvetica, Arial, sans-serif"
HEADING_FONT = "Helvetica, Arial, sans-serif"   # --typeHeaderPrimary (600)
BODY_FONT = "Helvetica, Arial, sans-serif"      # --typeBasePrimary


HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{ email_title }}</title>
  <style>
    body { margin: 0; padding: 0; background: %(BG)s; }
    a { color: %(TEXT)s; }
    @media (max-width: 600px) { .container { width: 100%% !important; } .pad { padding-left: 18px !important; padding-right: 18px !important; } }
  </style>
</head>
<body style="margin:0; padding:0; background:%(BG)s;">
<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" style="background:%(BG)s;">
  <tr><td align="center">
    <table role="presentation" class="container" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px; max-width:560px;">
      <tr>
        <td class="pad" style="padding:32px 0 24px; font-family:%(BODY)s;">
          <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td valign="middle">
              {%%- if shop.email_logo_url %%}
                <a href="{{ shop.url }}"><img src="{{ shop.email_logo_url }}" alt="{{ shop.name }}" width="{{ shop.email_logo_width | default: 70 }}" style="display:block; border:0;"></a>
              {%%- else %%}
                <a href="{{ shop.url }}" style="font-family:%(LOGO)s; font-size:28px; letter-spacing:0; color:%(TEXT)s; text-decoration:none;">{{ shop.name }}</a>
              {%%- endif %%}
            </td>
            <td valign="middle" align="right" style="font-family:%(BODY)s; font-size:14px; color:%(META)s; text-transform:uppercase;">{{ header_note }}</td>
          </tr></table>
        </td>
      </tr>
""" % dict(BG=BG, TEXT=TEXT, BODY=BODY_FONT, LOGO=LOGO_FONT, META=META)

FOOT = """      <tr>
        <td class="pad" style="padding:32px 0 0; border-top:1px solid %(LINE)s; font-family:%(BODY)s; font-size:14px; line-height:22px; color:%(META)s;">
          <p style="margin:0 0 24px;">This is a test message from {{ shop.name }}.</p>
        </td>
      </tr>
      <tr>
        <td class="pad" style="background:%(FBG)s; padding:28px 24px; font-family:%(BODY)s; font-size:13px; line-height:22px; color:%(FT)s;">
          <p style="margin:0 0 12px;"><strong>Test shop.</strong> This e-mail was sent from a demonstration store. No item will be shipped.</p>
          <p style="margin:0; font-size:12px; color:rgba(0, 0, 0, 0.75);">Copyright &copy; {{ 'now' | date: '%%Y' }}, <a href="{{ shop.url }}" style="color:rgba(0, 0, 0, 0.7);">{{ shop.name }}</a>. All rights reserved. See our terms of use and privacy notice.</p>
        </td>
      </tr>
    </table>
  </td></tr>
</table>
</body>
</html>
""" % dict(LINE=LINE, BODY=BODY_FONT, META=META, TEXT=TEXT, FBG=FOOTER_BG, FT=FOOTER_TEXT)


def title(h1, text):
    return """      <tr>
        <td class="pad" style="padding:8px 0 24px; font-family:%(BODY)s;">
          <h2 style="margin:0 0 12px; font-family:%(HEAD)s; font-size:26px; line-height:32px; font-weight:600; letter-spacing:0.025em; color:%(TEXT)s;">%(H1)s</h2>
          <p style="margin:0; font-size:16px; line-height:24px; color:%(META)s;">%(TXT)s</p>
        </td>
      </tr>
""" % dict(BODY=BODY_FONT, HEAD=HEADING_FONT, TEXT=TEXT, META=META, H1=h1, TXT=text)


def buttons(label, url, secondary=True):
    sec = ('<td style="padding-left:20px; font-family:%s; font-size:15px;"><span style="color:%s;">or</span> '
           '<a href="{{ shop.url }}" style="color:%s;">Visit our store</a></td>' % (BODY_FONT, META, TEXT)) if secondary else ''
    return """      <tr>
        <td class="pad" style="padding:0 0 32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td bgcolor="%(BG)s" style="border-radius:0; background:%(BG)s;"><a href="%(URL)s" style="display:inline-block; padding:16px 28px; font-family:%(BODY)s; font-size:15px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:%(TXT)s; text-decoration:none;">%(LABEL)s</a></td>
            %(SEC)s
          </tr></table>
        </td>
      </tr>
""" % dict(BG=BUTTON_BG, URL=url, BODY=BODY_FONT, TXT=BUTTON_TEXT, LABEL=label, SEC=sec)


def heading(text):
    return """      <tr><td class="pad" style="padding:24px 0 12px; border-top:1px solid %s; font-family:%s; font-size:18px; font-weight:600; color:%s;">%s</td></tr>
""" % (LINE, HEADING_FONT, TEXT, text)


def line_items(loop='line_items'):
    return """      <tr><td class="pad" style="padding:0 0 12px;">
        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0">
          {%%- for line in %(LOOP)s %%}{%%- assign item = %(ITEM)s %%}
          <tr>
            <td width="72" style="padding:10px 0;">{%%- if item.image %%}<img src="{{ item.image | img_url: 'compact_cropped' }}" alt="" width="60" height="60" style="display:block; width:60px; height:60px; border-radius:8px; border:1px solid %(LINE)s; object-fit:cover;">{%%- endif %%}</td>
            <td style="padding:10px 12px; font-family:%(BODY)s; font-size:15px; line-height:21px; color:%(TEXT)s;">
              {{ item.title }} &times; {{ line.quantity }}
              {%%- if item.variant_title != blank and item.variant_title != 'Default Title' %%}<br><span style="font-size:14px; color:%(META)s;">{{ item.variant_title }}</span>{%%- endif %%}
              {%%- for discount_allocation in item.discount_allocations %%}<br><span style="font-size:14px; color:%(META)s;">{{ discount_allocation.discount_application.title | upcase }} (-{{ discount_allocation.amount | money }})</span>{%%- endfor %%}
            </td>
            <td align="right" style="padding:10px 0; font-family:%(BODY)s; font-size:15px; font-weight:700; color:%(TEXT)s; white-space:nowrap;">
              {%%- if item.original_line_price != item.final_line_price %%}<del style="font-weight:400; color:%(META)s;">{{ item.original_line_price | money }}</del><br>{%%- endif %%}
              {%%- if item.final_line_price == 0 %%}Free{%%- else %%}{{ item.final_line_price | money }}{%%- endif %%}
            </td>
          </tr>
          {%%- endfor %%}
        </table>
      </td></tr>
""" % dict(LOOP=loop, ITEM='line.line_item' if loop.startswith(('fulfillment.', 'refund_')) else 'line', LINE=LINE, BODY=BODY_FONT, TEXT=TEXT, META=META)


def row(label, value, bold=False):
    w = 'font-weight:700; ' if bold else ''
    return ('<tr><td style="padding:4px 0; font-family:%s; font-size:15px; color:%s;">%s</td>'
            '<td align="right" style="padding:4px 0; font-family:%s; font-size:15px; %scolor:%s;">%s</td></tr>' % (BODY_FONT, META, label, BODY_FONT, w, TEXT, value))


TOTALS = """      <tr><td class="pad" style="padding:12px 0 24px; border-top:1px solid %s;">
        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0">
          %s
          {%%- for discount_application in discount_applications %%}{%%- if discount_application.target_selection == 'all' %%}
          %s
          {%%- endif %%}{%%- endfor %%}
          %s
          {%%- if tax_price > 0 %%}%s{%%- endif %%}
          %s
          {%%- if total_discounts > 0 %%}<tr><td colspan="2" align="right" style="padding:6px 0 0; font-family:%s; font-size:15px; color:%s;">You saved <strong>{{ total_discounts | money }}</strong></td></tr>{%%- endif %%}
        </table>
      </td></tr>
""" % (LINE, row('Subtotal', '{{ subtotal_price | money }}'), row('Discount ({{ discount_application.title }})', '-{{ discount_application.total_allocated_amount | money }}'),
       row('Shipping', '{% if shipping_price == 0 %}Free{% else %}{{ shipping_price | money }}{% endif %}'), row('Taxes', '{{ tax_price | money }}'),
       row('<strong style="color:%s;">Total</strong>' % TEXT, '{{ total_price | money_with_currency }}', True), BODY_FONT, META)

CUSTOMER = heading('Customer information') + """      <tr><td class="pad" style="padding:0 0 24px; font-family:%(BODY)s; font-size:15px; line-height:22px; color:%(META)s;">
        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0"><tr>
          {%%- if shipping_address %%}<td valign="top" width="50%%" style="padding:0 12px 16px 0;"><strong style="color:%(TEXT)s;">Shipping address</strong><br>{{ shipping_address | format_address }}</td>{%%- endif %%}
          {%%- if billing_address %%}<td valign="top" width="50%%" style="padding:0 0 16px;"><strong style="color:%(TEXT)s;">Billing address</strong><br>{{ billing_address | format_address }}</td>{%%- endif %%}
        </tr><tr>
          {%%- if shipping_method %%}<td valign="top" style="padding:0 12px 0 0;"><strong style="color:%(TEXT)s;">Shipping method</strong><br>{{ shipping_method.title }}</td>{%%- endif %%}
          <td valign="top"><strong style="color:%(TEXT)s;">Payment</strong><br>{%%- for transaction in transactions %%}{%%- if transaction.status == 'success' %%}{{ transaction.gateway_display_name }} &mdash; {{ transaction.amount | money }}<br>{%%- endif %%}{%%- endfor %%}</td>
        </tr></table>
      </td></tr>
""" % dict(BODY=BODY_FONT, META=META, TEXT=TEXT)


def page(note, body):
    return "{%- assign email_title = '" + note + "' -%}\n{%- capture header_note %}" + note + "{% endcapture -%}\n" + HEAD + body + FOOT


EMAILS = {
    'order-confirmation': page('Order {{ order_name }}',
        title('Thank you for your purchase!', 'Hi {{ customer.first_name }}, we&rsquo;re getting your order ready to be shipped. We will notify you when it has been sent.')
        + buttons('View your order', '{{ order_status_url }}') + heading('Order summary') + line_items('subtotal_line_items') + TOTALS + CUSTOMER),
    'shipping-confirmation': page('Order {{ order_name }}',
        title('Your order is on the way', 'Your order is on the way. Track your shipment to see the delivery status.')
        + buttons('View your order', '{{ order_status_url }}')
        + """      {%- if fulfillment.tracking_numbers.size > 0 %}<tr><td class="pad" style="padding:0 0 24px; font-family:""" + BODY_FONT + """; font-size:15px; color:""" + META + """;">{{ fulfillment.tracking_company }} tracking number: {% for number in fulfillment.tracking_numbers %}<a href="{{ fulfillment.tracking_urls[forloop.index0] }}" style="color:""" + TEXT + """;">{{ number }}</a>{% unless forloop.last %}, {% endunless %}{% endfor %}</td></tr>{%- endif %}
""" + heading('Items in this shipment') + line_items('fulfillment.fulfillment_line_items')),
    'abandoned-checkout': page('',
        title('Complete your purchase', 'You left items in your cart. Complete your purchase before they sell out.')
        + buttons('Complete your purchase', '{{ url }}') + heading('Order summary') + line_items('line_items')),
    'order-cancelled': page('Order {{ order_name }}',
        title('Order {{ order_name }} has been canceled',
              'Order {{ order_name }} was canceled {% case cancel_reason %}{% when \'customer\' %}at your request{% when \'inventory\' %}because we did not have enough stock to fulfill your order{% when \'fraud\' %}because we suspect it to be fraudulent{% when \'declined\' %}because your payment was declined{% else %}due to unforeseen circumstances{% endcase %}. {% if financial_status == \'voided\' %}Your payment has been voided.{% elsif financial_status == \'refunded\' %}Your payment has been refunded.{% endif %}')
        + buttons('Visit our store', '{{ shop.url }}', secondary=False) + heading('Order summary') + line_items('subtotal_line_items') + TOTALS),
    'refund-notification': page('Order {{ order_name }}',
        title('Refund notification', 'You have been refunded <strong style="color:' + TEXT + ';">{{ amount | money }}</strong>. Refunds can take up to 10 days to appear on your statement.')
        + buttons('View your order', '{{ order_status_url }}') + heading('Refunded items') + line_items('refund_line_items')),
    'customer-account-welcome': page('',
        title('Welcome to {{ shop.name }}!', 'You&rsquo;ve activated your customer account. Next time you shop with us, log in for faster checkout.')
        + buttons('Visit our store', '{{ shop.url }}', secondary=False)),
    'contact-form-received': page('',
        title('Thanks for contacting us', 'Hi{% if customer.first_name %} {{ customer.first_name }}{% endif %}, we received your message and will get back to you as soon as possible.')
        + buttons('Visit our store', '{{ shop.url }}', secondary=False)),
    'gift-card-created': page('',
        title('Here&rsquo;s your gift card', '{% if gift_card.message %}{{ gift_card.message }}<br><br>{% endif %}Use this code at checkout to redeem your {{ gift_card.initial_value | money_without_trailing_zeros }} gift card.')
        + """      <tr><td class="pad" align="center" style="padding:0 0 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid """ + LINE + """; border-radius:16px;"><tr><td align="center" style="padding:28px 16px; font-family:""" + BODY_FONT + """;">
          <p style="margin:0 0 8px; font-family:""" + HEADING_FONT + """; font-size:28px; font-weight:700; color:""" + TEXT + """;">{{ gift_card.balance | money }}</p>
          <p style="margin:0; font-size:18px; letter-spacing:0.1em; color:""" + TEXT + """;">{{ gift_card.code | format_code }}</p>
          {%- if gift_card.expires_on %}<p style="margin:8px 0 0; font-size:14px; color:""" + META + """;">Expires on {{ gift_card.expires_on | date: '%d/%m/%Y' }}</p>{%- endif %}
        </td></tr></table>
      </td></tr>
""" + buttons('View gift card', '{{ gift_card.url }}')),
}

SAMPLE = {
    'shop': {'name': 'Brand US', 'url': 'https://example.com', 'email': 'test@example.com', 'email_logo_url': None},
    'order_name': '#1001', 'order_status_url': '#', 'url': '#', 'customer': {'first_name': 'Emma'},
    'subtotal_line_items': [
        {'title': 'The Navy Agenda', 'quantity': 1, 'variant_title': 'Default Title', 'image': None,
         'original_line_price': 13900, 'final_line_price': 13900, 'discount_allocations': []},
        {'title': 'Plain', 'quantity': 1, 'variant_title': 'Default Title', 'image': None, 'original_line_price': 600, 'final_line_price': 600, 'discount_allocations': []}],
    'subtotal_price': 14500, 'shipping_price': 395, 'tax_price': 0, 'total_price': 14895, 'total_discounts': 0, 'discount_applications': [],
    'shipping_address': True, 'billing_address': True, 'shipping_method': {'title': '48-hour delivery'},
    'transactions': [{'status': 'success', 'gateway_display_name': 'Bogus Gateway', 'amount': 14895}],
    'fulfillment': {'tracking_company': 'DHL', 'tracking_numbers': ['9400111899223197428490'], 'tracking_urls': ['#']},
    'cancel_reason': 'customer', 'financial_status': 'refunded', 'amount': 14895,
    'gift_card': {'balance': 5000, 'initial_value': 5000, 'code': 'ABCD EFGH IJKL MNOP', 'url': '#', 'message': None, 'expires_on': None},
}
SAMPLE['line_items'] = SAMPLE['subtotal_line_items']
SAMPLE['refund_line_items'] = [{'line_item': i, 'quantity': i['quantity']} for i in SAMPLE['subtotal_line_items'][:1]]
SAMPLE['fulfillment']['fulfillment_line_items'] = [{'line_item': i, 'quantity': i['quantity']} for i in SAMPLE['subtotal_line_items']]

if __name__ == '__main__':
    env = Environment()
    env.filters['money'] = lambda c: '£' + ('{:,.2f}'.format(float(c or 0) / 100))
    env.filters['money_with_currency'] = lambda c: env.filters['money'](c) + ' GBP'
    env.filters['money_without_trailing_zeros'] = lambda c: env.filters['money'](c).replace('.00', '')
    env.filters['format_address'] = lambda a: 'Test Customer<br>1 Test Street<br>London SW1A 1AA<br>United Kingdom'
    env.filters['img_url'] = lambda *a, **k: ''
    env.filters['format_code'] = lambda c: c
    os.makedirs(os.path.join(HERE, 'preview'), exist_ok=True)
    for name, source in EMAILS.items():
        open(os.path.join(HERE, name + '.liquid'), 'w', encoding='utf8', newline='\n').write(source)
        html = env.from_string(source).render(**SAMPLE)
        open(os.path.join(HERE, 'preview', name + '.html'), 'w', encoding='utf8', newline='\n').write(html)
    print('ok', len(EMAILS))
