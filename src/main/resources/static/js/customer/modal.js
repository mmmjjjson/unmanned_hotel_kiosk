/* 모달 열기 (사용 시 모달 이름 수정하면서 사용할 것!) */
function openModal() {
    const modal = document.querySelector('.modal-overlay')
    modal.classList.remove('hidden');

}

/* 모달 닫기 (사용 시 모달 이름 수정하면서 사용할 것!) */
function closeModal() {
    const modal = document.querySelector('.modal-overlay')
    modal.classList.add('hidden');
}