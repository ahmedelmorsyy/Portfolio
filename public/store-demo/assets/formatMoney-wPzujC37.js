const n=new Intl.NumberFormat("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});function i(m){const t=Number(m);return n.format(Number.isFinite(t)?t:0)}export{i as f};
