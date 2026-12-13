<template>
  <div class="checkout">
    <h2 class="page-title">订单结算</h2>

    <div v-if="cartStore.isEmpty" class="empty-cart">
      <p>购物车是空的，请先去挑选商品。</p>
      <router-link to="/">返回首页</router-link>
    </div>

    <div v-else class="checkout-container">
      <section class="checkout-form">
        <h3>收货信息</h3>
        <div class="form-row">
          <div class="form-group">
            <label>收货人姓名</label>
            <input v-model="form.receiverName" type="text" placeholder="请输入收货人姓名" />
            <span v-if="errors.receiverName" class="error">{{ errors.receiverName }}</span>
          </div>
          <div class="form-group">
            <label>手机号码</label>
            <input v-model="form.phone" type="tel" placeholder="请输入11位手机号" />
            <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
          </div>
        </div>

        <div class="form-row form-row-3">
          <div class="form-group">
            <label>省份</label>
            <input v-model="form.province" type="text" placeholder="如：浙江省" />
            <span v-if="errors.province" class="error">{{ errors.province }}</span>
          </div>
          <div class="form-group">
            <label>城市</label>
            <input v-model="form.city" type="text" placeholder="如：宁波市" />
            <span v-if="errors.city" class="error">{{ errors.city }}</span>
          </div>
          <div class="form-group">
            <label>区/县</label>
            <input v-model="form.district" type="text" placeholder="如：海曙区" />
            <span v-if="errors.district" class="error">{{ errors.district }}</span>
          </div>
        </div>

        <div class="form-group">
          <label>详细地址</label>
          <input v-model="form.address" type="text" placeholder="街道、门牌号" />
          <span v-if="errors.address" class="error">{{ errors.address }}</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>邮政编码（选填）</label>
            <input v-model="form.postcode" type="text" placeholder="6位数字" />
            <span v-if="errors.postcode" class="error">{{ errors.postcode }}</span>
          </div>
          <div class="form-group">
            <label>送货时间</label>
            <select v-model="form.deliveryTime">
              <option v-for="t in deliveryTimes" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>配送方式</label>
          <label class="radio"><input type="radio" v-model="form.delivery" value="standard" /> 标准配送（免费）</label>
          <label class="radio"><input type="radio" v-model="form.delivery" value="express" /> 快速配送（¥10）</label>
        </div>

        <div class="form-group">
          <label>支付方式</label>
          <select v-model="form.paymentMethod">
            <option v-for="p in paymentMethods" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>
      </section>

      <aside class="checkout-summary">
        <div class="summary-card">
          <h3>订单明细</h3>
          <div class="summary-item"><span>商品总价</span><span>¥{{ cartStore.cartTotal.toFixed(2) }}</span></div>
          <div v-if="cartStore.discountAmount > 0" class="summary-item discount">
            <span>优惠</span><span>-¥{{ cartStore.discountAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-item"><span>配送费</span><span>¥{{ shippingFee.toFixed(2) }}</span></div>
          <div class="summary-divider"></div>
          <div class="summary-total"><span>应付总额</span><span class="total-price">¥{{ totalAmount.toFixed(2) }}</span></div>
          <button class="submit-btn" @click="submitOrder">提交订单</button>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()

const paymentMethods = ['微信支付', '支付宝', '银行卡', '货到付款']
const deliveryTimes = ['不限时间', '工作日送达', '周末送达']

const form = ref({
  receiverName: '', phone: '',
  province: '', city: '', district: '', address: '', postcode: '',
  delivery: 'standard', paymentMethod: '微信支付', deliveryTime: '不限时间'
})
const errors = ref<Record<string, string>>({})

const shippingFee = computed(() => form.value.delivery === 'express' ? 10 : 0)
const totalAmount = computed(() => cartStore.finalTotal + shippingFee.value)

const validateOrderForm = () => {
  const e: Record<string, string> = {}
  if (!form.value.receiverName.trim()) e.receiverName = '请输入收货人姓名'
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!form.value.phone.trim()) e.phone = '请输入手机号码'
  else if (!phoneRegex.test(form.value.phone.trim())) e.phone = '请输入正确的手机号码'
  if (!form.value.province.trim()) e.province = '请输入省份'
  if (!form.value.city.trim()) e.city = '请输入城市'
  if (!form.value.district.trim()) e.district = '请输入区/县'
  if (!form.value.address.trim()) e.address = '请输入详细地址'
  if (form.value.postcode.trim() && !/^\d{6}$/.test(form.value.postcode.trim())) {
    e.postcode = '邮编应为6位数字'
  }
  errors.value = e
  return Object.keys(e).length === 0
}

const submitOrder = () => {
  if (!validateOrderForm()) return
  const orderItems = cartStore.items.map(item => ({
    id: item.id, name: item.name, price: item.price, quantity: item.quantity
  }))
  const fullAddress = `${form.value.province}${form.value.city}${form.value.district}${form.value.address}`
  const newOrder = orderStore.createOrder(
    orderItems, totalAmount.value, fullAddress,
    form.value.paymentMethod, form.value.deliveryTime
  )
  cartStore.clearCart()
  alert(`订单提交成功！\n订单号：${newOrder.id}\n支付方式：${newOrder.paymentMethod}`)
  router.push('/user')
}
</script>

<style scoped>
.checkout { max-width: 1280px; margin: 0 auto; padding: 0 20px 40px; }
.page-title { font-size: 32px; margin-bottom: 30px; color: #333; }
.checkout-container { display: grid; grid-template-columns: 1fr 360px; gap: 30px; }
.checkout-form, .summary-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,.1); padding: 24px; }
.checkout-form h3 { margin: 0 0 20px; font-size: 18px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.form-row-3 { grid-template-columns: 1fr 1fr 1fr; }
.form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
.form-group label { font-weight: 600; font-size: 14px; color: #555; }
.form-group input, .form-group select { padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 4px; }
.form-group .radio { font-weight: normal; }
.error { color: #f44336; font-size: 12px; }
.checkout-summary { height: fit-content; position: sticky; top: 100px; }
.summary-card h3 { margin: 0 0 20px; font-size: 18px; }
.summary-item { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; color: #666; }
.summary-divider { height: 1px; background: #e0e0e0; margin: 15px 0; }
.summary-total { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 20px; }
.total-price { color: #ff6b6b; font-size: 20px; }
.submit-btn { width: 100%; padding: 12px; background: #4caf50; color: white; border: none; border-radius: 4px; font-size: 16px; font-weight: 600; cursor: pointer; }
.empty-cart { text-align: center; padding: 60px; background: white; border-radius: 8px; }
@media (max-width: 768px) { .checkout-container { grid-template-columns: 1fr; } }
</style>
