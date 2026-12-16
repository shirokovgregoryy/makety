// Demo pickup addresses and a per-tab profile shared by account and checkout.
const customerDemo=(() => {
  const key='vesh.collection.demoProfile';
  const sampleEmail='anna@example.com';
  const points=[
    ['Санкт-Петербург','Литейный проспект, 16'],
    ['Санкт-Петербург','улица Марата, 42'],
    ['Москва','улица Покровка, 24'],
    ['Москва','Ленинградский проспект, 32'],
    ['Казань','улица Баумана, 31'],
    ['Екатеринбург','улица Малышева, 48'],
    ['Новосибирск','Красный проспект, 18']
  ];
  function restore() {
    try {
      const data=JSON.parse(sessionStorage.getItem(key));
      if (data && ['email','first','last','phone'].every(k=>typeof data[k]==='string')
        && (data.point===null || (Number.isInteger(data.point)&&points[data.point]))) return data;
    } catch {}
    return null;
  }
  return {key,sampleEmail,points,restore};
})();
