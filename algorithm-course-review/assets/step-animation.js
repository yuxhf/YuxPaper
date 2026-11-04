/* Adapted from yux-research-html-deck/assets/report-kit/step-animation.js. */
(() => {
  class StepAnimation {
    constructor(root) {
      this.root=root; this.index=0; this.timer=null;
      this.spec=JSON.parse(root.querySelector('[data-step-spec]').textContent);
      this.interval=Math.max(1200,Number(root.dataset.autoplayMs||3200));
      this.motion=window.matchMedia('(prefers-reduced-motion: reduce)');
      root.querySelector('[data-step-prev]').addEventListener('click',()=>this.go(this.index-1));
      root.querySelector('[data-step-next]').addEventListener('click',()=>this.go(this.index+1));
      root.querySelector('[data-step-final]').addEventListener('click',()=>this.go(this.spec.steps.length-1));
      root.querySelector('[data-step-play]').addEventListener('click',()=>this.timer?this.stop():this.play());
      root.addEventListener('keydown',event=>{
        if(event.target.matches('select,input,textarea'))return;
        if(event.key==='ArrowLeft'){event.preventDefault();this.go(this.index-1);}
        if(event.key==='ArrowRight'){event.preventDefault();this.go(this.index+1);}
      });
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stop();});
      document.addEventListener('learning-animation-stop',()=>this.stop());
      document.addEventListener('learning-animation-play',event=>{if(event.detail!==root.id)this.stop();});
      this.motion.addEventListener('change',()=>{this.stop();this.updateMotion();});
      if('IntersectionObserver'in window){this.observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)this.stop();});this.observer.observe(root);}
      const dots=root.querySelector('[data-step-dots]');
      dots.replaceChildren(...this.spec.steps.map((step,index)=>{
        const button=document.createElement('button');button.type='button';button.className='step-dot';
        button.textContent=String(index+1);button.setAttribute('aria-label',`转到第 ${index+1} 步：${step.title}`);
        button.addEventListener('click',()=>this.go(index));return button;
      }));
      this.updateMotion();this.render();
    }
    updateMotion(){const b=this.root.querySelector('[data-step-play]');b.disabled=this.motion.matches;b.title=this.motion.matches?'已启用减少动态效果，可用上一步、下一步逐步查看':'每 3.2 秒推进一步，到最后自动停止';}
    setText(selector,value){const n=this.root.querySelector(selector);if(n){n.textContent=value||'';n.hidden=!value;}}
    render(){
      const s=this.spec.steps[this.index];
      this.root.dataset.stepIndex=String(this.index);
      this.root.querySelectorAll('[data-show]').forEach(n=>{const show=n.dataset.show.split(',').map(Number).includes(this.index);n.hidden=!show;n.setAttribute('aria-hidden',String(!show));n.classList.toggle('is-visible',show);});
      this.setText('[data-step-title]',s.title);this.setText('[data-step-description]',s.description);
      this.setText('[data-step-formula]',s.formula);this.setText('[data-step-takeaway]',s.takeaway);
      this.setText('[data-step-count]',`第 ${this.index+1} / ${this.spec.steps.length} 步`);
      this.root.querySelectorAll('.step-dot').forEach((b,i)=>b.setAttribute('aria-current',i===this.index?'step':'false'));
      this.root.querySelector('[data-step-prev]').disabled=this.index===0;
      this.root.querySelector('[data-step-next]').disabled=this.index===this.spec.steps.length-1;
      this.root.dispatchEvent(new CustomEvent('stepchange',{detail:{index:this.index,step:s}}));
    }
    go(index){this.stop();this.index=Math.max(0,Math.min(this.spec.steps.length-1,index));this.render();}
    play(){
      if(this.motion.matches||this.spec.steps.length<2)return;
      document.dispatchEvent(new CustomEvent('learning-animation-play',{detail:this.root.id}));
      if(this.index>=this.spec.steps.length-1)this.index=0;
      this.render();this.root.querySelector('[data-step-play]').textContent='暂停';this.root.dataset.playing='true';
      this.timer=setInterval(()=>{this.index++;this.render();if(this.index===this.spec.steps.length-1)this.stop();},this.interval);
    }
    stop(){if(this.timer)clearInterval(this.timer);this.timer=null;this.root.dataset.playing='false';this.root.querySelector('[data-step-play]').textContent='播放';}
  }
  document.querySelectorAll('[data-step-animation]').forEach(root=>new StepAnimation(root));
  document.querySelector('[data-obst-dataset]')?.addEventListener('change',event=>{
    document.dispatchEvent(new Event('learning-animation-stop'));
    document.querySelectorAll('[data-obst-view]').forEach(view=>view.hidden=view.dataset.obstView!==event.target.value);
  });
})();
