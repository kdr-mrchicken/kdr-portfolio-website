import { Controller } from '@hotwired/stimulus';

// https://stimulus.hotwired.dev/reference/controllers
export default class extends Controller {
    connect() {
        this.element.textContent = 'Hello Stimulus! Edit me in assets/controllers/hello_controller.js';
    }
}
